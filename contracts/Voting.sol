// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

contract Voting {
    event Voted(address indexed voter, uint256 indexed candidateId);

    mapping(uint256 => uint256) public votesReceived;
    mapping(address => bool) public hasVoted;
    uint256 internal totalVotesCast;

    function vote(uint256 candidateId) public virtual {
        require(!hasVoted[msg.sender], "Already voted");
        hasVoted[msg.sender] = true;
        votesReceived[candidateId] += 1;
        totalVotesCast += 1;
        emit Voted(msg.sender, candidateId);
    }

    function getVotes(uint256 candidateId) external view returns (uint256) {
        return votesReceived[candidateId];
    }

    function getTotalVotesCast() external view returns (uint256) {
        return totalVotesCast;
    }

    function hasAddressVoted(address addr) external view returns (bool) {
        return hasVoted[addr];
    }
}
