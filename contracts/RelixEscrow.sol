// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import {FHE, eaddress, euint128} from "@fhenixprotocol/cofhe-contracts/FHE.sol";

/**
 * @title RelixEscrow
 * @dev Non-custodial claim-link payout protocol
 * Users create claim links backed by smart-contract escrow
 * Recipients open links and claim funds securely
 */
contract RelixEscrow is ReentrancyGuard, Ownable {
    using SafeERC20 for IERC20;

    // ============== Types ==============

    struct Claim {
        address creator;
        address allowedReceiver; // 0x0 = anyone can claim
        address tokenAddress; // 0x0 for ETH
        uint256 amount;
        uint256 expiryTimestamp;
        bool claimed;
        bool cancelled;
    }

    struct ConfidentialClaim {
        eaddress encryptedAllowedReceiver;
        euint128 encryptedAmount;
        bool initialized;
    }

    // ============== State ==============

    mapping(uint256 => Claim) public claims;
    mapping(uint256 => ConfidentialClaim) private confidentialClaims;
    uint256 public claimCounter;
    uint256 public totalEscrowed;

    // ============== Events ==============

    event ClaimCreated(
        uint256 indexed claimId,
        address indexed creator,
        address indexed receiver,
        address token,
        uint256 amount,
        uint256 expiryTimestamp
    );

    event ClaimClaimed(
        uint256 indexed claimId,
        address indexed claimer,
        address indexed token,
        uint256 amount
    );

    event ClaimCancelled(
        uint256 indexed claimId,
        address indexed creator,
        uint256 amount,
        address token
    );

    event ClaimExpired(
        uint256 indexed claimId,
        address indexed creator,
        uint256 amount
    );

    // ============== Errors ==============

    error InvalidAmount();
    error InvalidExpiry();
    error ClaimNotFound();
    error ClaimAlreadyClaimed();
    error ClaimAlreadyCancelled();
    error ClaimNotExpired();
    error NotCreator();
    error NotEligible();
    error TransferFailed();
    error InsufficientBalance();
    error AmountTooLargeForFhe();

    // ============== Constructor ==============

    constructor() Ownable(msg.sender) {}

    // ============== Core Functions ==============

    /**
     * @dev Create a claim with ETH
     * @param receiver Address that can claim (0x0 = anyone)
     * @param expiryDuration Duration in seconds
     * @return claimId ID of the created claim
     */
    function createClaimETH(
        address receiver,
        uint256 expiryDuration
    ) external payable nonReentrant returns (uint256) {
        if (msg.value == 0) revert InvalidAmount();
        if (expiryDuration == 0) revert InvalidExpiry();

        uint256 claimId = claimCounter++;
        uint256 expiryTimestamp = block.timestamp + expiryDuration;

        claims[claimId] = Claim({
            creator: msg.sender,
            allowedReceiver: receiver,
            tokenAddress: address(0), // 0x0 denotes ETH
            amount: msg.value,
            expiryTimestamp: expiryTimestamp,
            claimed: false,
            cancelled: false
        });

        _initializeConfidentialState(claimId, receiver, msg.value, msg.sender);

        totalEscrowed += msg.value;

        emit ClaimCreated(
            claimId,
            msg.sender,
            receiver,
            address(0),
            msg.value,
            expiryTimestamp
        );

        return claimId;
    }

    /**
     * @dev Create a claim with ERC20 token
     * @param token ERC20 token address
     * @param amount Amount to escrow
     * @param receiver Address that can claim (0x0 = anyone)
     * @param expiryDuration Duration in seconds
     * @return claimId ID of the created claim
     */
    function createClaimERC20(
        address token,
        uint256 amount,
        address receiver,
        uint256 expiryDuration
    ) external nonReentrant returns (uint256) {
        if (amount == 0) revert InvalidAmount();
        if (expiryDuration == 0) revert InvalidExpiry();
        if (token == address(0)) revert InvalidAmount();

        // Check balance before transfer
        if (IERC20(token).balanceOf(msg.sender) < amount) {
            revert InsufficientBalance();
        }
        if (amount > type(uint128).max) revert AmountTooLargeForFhe();

        uint256 claimId = claimCounter++;
        uint256 expiryTimestamp = block.timestamp + expiryDuration;

        // Transfer tokens from creator to this contract
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);

        claims[claimId] = Claim({
            creator: msg.sender,
            allowedReceiver: receiver,
            tokenAddress: token,
            amount: amount,
            expiryTimestamp: expiryTimestamp,
            claimed: false,
            cancelled: false
        });

        _initializeConfidentialState(claimId, receiver, amount, msg.sender);

        emit ClaimCreated(
            claimId,
            msg.sender,
            receiver,
            token,
            amount,
            expiryTimestamp
        );

        return claimId;
    }

    /**
     * @dev Claim funds from an existing claim
     * @param claimId ID of the claim
     */
    function claim(uint256 claimId) external nonReentrant {
        Claim storage claim_ = claims[claimId];

        if (claim_.tokenAddress == address(0) && claim_.amount == 0) {
            revert ClaimNotFound();
        }

        if (claim_.claimed) revert ClaimAlreadyClaimed();
        if (claim_.cancelled) revert ClaimAlreadyCancelled();
        if (block.timestamp > claim_.expiryTimestamp) {
            revert InvalidExpiry();
        }

        // Check eligibility
        if (claim_.allowedReceiver != address(0)) {
            if (msg.sender != claim_.allowedReceiver) {
                revert NotEligible();
            }
        }

        claim_.claimed = true;

        if (confidentialClaims[claimId].initialized) {
            FHE.allow(confidentialClaims[claimId].encryptedAmount, msg.sender);
            FHE.allow(
                confidentialClaims[claimId].encryptedAllowedReceiver,
                msg.sender
            );
        }

        // Transfer funds
        if (claim_.tokenAddress == address(0)) {
            // ETH transfer
            if (address(this).balance < claim_.amount) {
                revert TransferFailed();
            }
            (bool success, ) = payable(msg.sender).call{value: claim_.amount}(
                ""
            );
            if (!success) revert TransferFailed();
        } else {
            // ERC20 transfer
            IERC20(claim_.tokenAddress).safeTransfer(msg.sender, claim_.amount);
        }

        emit ClaimClaimed(
            claimId,
            msg.sender,
            claim_.tokenAddress,
            claim_.amount
        );
    }

    /**
     * @dev Cancel a claim and refund creator (only after expiry)
     * @param claimId ID of the claim
     */
    function cancelExpired(uint256 claimId) external nonReentrant {
        Claim storage claim_ = claims[claimId];

        if (claim_.tokenAddress == address(0) && claim_.amount == 0) {
            revert ClaimNotFound();
        }

        if (msg.sender != claim_.creator) revert NotCreator();
        if (claim_.claimed) revert ClaimAlreadyClaimed();
        if (claim_.cancelled) revert ClaimAlreadyCancelled();
        if (block.timestamp <= claim_.expiryTimestamp) revert ClaimNotExpired();

        claim_.cancelled = true;

        // Refund creator
        if (claim_.tokenAddress == address(0)) {
            // ETH refund
            if (address(this).balance < claim_.amount) {
                revert TransferFailed();
            }
            (bool success, ) = payable(msg.sender).call{value: claim_.amount}(
                ""
            );
            if (!success) revert TransferFailed();
        } else {
            // ERC20 refund
            IERC20(claim_.tokenAddress).safeTransfer(
                msg.sender,
                claim_.amount
            );
        }

        emit ClaimCancelled(
            claimId,
            msg.sender,
            claim_.amount,
            claim_.tokenAddress
        );
    }

    /**
     * @dev Cancel a claim early (by creator before expiry)
     * @param claimId ID of the claim
     */
    function cancelClaim(uint256 claimId) external nonReentrant {
        Claim storage claim_ = claims[claimId];

        if (claim_.tokenAddress == address(0) && claim_.amount == 0) {
            revert ClaimNotFound();
        }

        if (msg.sender != claim_.creator) revert NotCreator();
        if (claim_.claimed) revert ClaimAlreadyClaimed();
        if (claim_.cancelled) revert ClaimAlreadyCancelled();

        claim_.cancelled = true;

        // Refund creator
        if (claim_.tokenAddress == address(0)) {
            // ETH refund
            (bool success, ) = payable(msg.sender).call{value: claim_.amount}(
                ""
            );
            if (!success) revert TransferFailed();
        } else {
            // ERC20 refund
            IERC20(claim_.tokenAddress).safeTransfer(
                msg.sender,
                claim_.amount
            );
        }

        emit ClaimCancelled(
            claimId,
            msg.sender,
            claim_.amount,
            claim_.tokenAddress
        );
    }

    // ============== View Functions ==============

    /**
     * @dev Get claim details
     * @param claimId ID of the claim
        * @return claimData Claim struct
     */
    function getClaim(uint256 claimId)
        external
        view
        returns (Claim memory claimData)
    {
        return claims[claimId];
    }

    /**
     * @dev Grants the caller private view access to the encrypted claim fields.
     * Caller must be the creator or the allowed receiver.
     */
    function allowPrivateClaimView(uint256 claimId) external {
        Claim memory claim_ = claims[claimId];
        if (claim_.tokenAddress == address(0) && claim_.amount == 0) {
            revert ClaimNotFound();
        }

        bool isAllowedReceiver =
            claim_.allowedReceiver != address(0) &&
            msg.sender == claim_.allowedReceiver;

        if (msg.sender != claim_.creator && !isAllowedReceiver) {
            revert NotEligible();
        }

        ConfidentialClaim storage confidential = confidentialClaims[claimId];
        if (!confidential.initialized) {
            revert ClaimNotFound();
        }

        FHE.allow(confidential.encryptedAmount, msg.sender);
        FHE.allow(confidential.encryptedAllowedReceiver, msg.sender);
    }

    /**
     * @dev Returns encrypted claim amount handle for private off-chain decrypt.
     */
    function getEncryptedAmount(uint256 claimId)
        external
        view
        returns (euint128)
    {
        ConfidentialClaim memory confidential = confidentialClaims[claimId];
        if (!confidential.initialized) revert ClaimNotFound();
        return confidential.encryptedAmount;
    }

    /**
     * @dev Returns encrypted receiver handle for private off-chain decrypt.
     */
    function getEncryptedAllowedReceiver(uint256 claimId)
        external
        view
        returns (eaddress)
    {
        ConfidentialClaim memory confidential = confidentialClaims[claimId];
        if (!confidential.initialized) revert ClaimNotFound();
        return confidential.encryptedAllowedReceiver;
    }

    /**
     * @dev Check if a claim is valid and can be claimed
     * @param claimId ID of the claim
     * @return isValid Whether the claim is valid
     */
    function isClaimValid(uint256 claimId) external view returns (bool) {
        Claim memory claim_ = claims[claimId];
        return !claim_.claimed && !claim_.cancelled && block.timestamp <= claim_.expiryTimestamp;
    }

    /**
     * @dev Check if a claim has expired
     * @param claimId ID of the claim
     * @return isExpired Whether the claim is expired
     */
    function isClaimExpired(uint256 claimId) external view returns (bool) {
        Claim memory claim_ = claims[claimId];
        return block.timestamp > claim_.expiryTimestamp;
    }

    function _initializeConfidentialState(
        uint256 claimId,
        address receiver,
        uint256 amount,
        address creator
    ) internal {
        if (amount > type(uint128).max) revert AmountTooLargeForFhe();

        ConfidentialClaim storage confidential = confidentialClaims[claimId];
        confidential.encryptedAllowedReceiver = FHE.asEaddress(receiver);
        confidential.encryptedAmount = FHE.asEuint128(uint128(amount));
        confidential.initialized = true;

        FHE.allowThis(confidential.encryptedAllowedReceiver);
        FHE.allowThis(confidential.encryptedAmount);

        FHE.allow(confidential.encryptedAllowedReceiver, creator);
        FHE.allow(confidential.encryptedAmount, creator);

        if (receiver != address(0)) {
            FHE.allow(confidential.encryptedAllowedReceiver, receiver);
            FHE.allow(confidential.encryptedAmount, receiver);
        }
    }

    // ============== Receive Function ==============

    receive() external payable {}
}
