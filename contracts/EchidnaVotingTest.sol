// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

import './Voting.sol';

contract EchidnaVotingTest is Voting {
  // Arrays untuk melacak entitas agar bisa diiterasi pada properti global
  address[] public knownVoters;
  mapping(address => bool) public isKnownVoter;

  uint256[] public knownCandidates;
  mapping(uint256 => bool) public isKnownCandidate;

  // State sebelumnya & Flag Pelanggaran (Violation Flags) untuk cek transisi
  uint256 public previousTotalVotes;
  mapping(uint256 => uint256) public previousCandidateVotes;

  bool public monotonicity_violated = false;
  bool public atomic_voting_violated = false;
  bool public candidate_immutability_violated = false;

  // Override fungsi vote untuk menyisipkan tracker
  function vote(uint256 candidateId) public override {
    uint256 preTotal = totalVotesCast;

    // Eksekusi fungsi asli
    super.vote(candidateId);

    // Melacak voter
    if (!isKnownVoter[msg.sender]) {
      isKnownVoter[msg.sender] = true;
      knownVoters.push(msg.sender);
    }

    // Melacak kandidat
    if (!isKnownCandidate[candidateId]) {
      isKnownCandidate[candidateId] = true;
      knownCandidates.push(candidateId);
    }

    // Cek Pelanggaran Properti 3 (Monotonicity)
    if (totalVotesCast < previousTotalVotes) {
      monotonicity_violated = true;
    }
    previousTotalVotes = totalVotesCast;

    // Cek Pelanggaran Properti 5 (Atomic Voting)
    if (totalVotesCast != preTotal + 1) {
      atomic_voting_violated = true;
    }

    // Cek Pelanggaran Properti 7 (Candidate Immutability)
    if (votesReceived[candidateId] < previousCandidateVotes[candidateId]) {
      candidate_immutability_violated = true;
    }
    previousCandidateVotes[candidateId] = votesReceived[candidateId];
  }

  // --- ECHIDNA PROPERTIES ---

  // 1. Sum Integrity: Total suara global == jumlah suara seluruh kandidat
  function echidna_1_sum_integrity() public view returns (bool) {
    uint256 sum = 0;
    for (uint256 i = 0; i < knownCandidates.length; i++) {
      sum += votesReceived[knownCandidates[i]];
    }
    return sum == totalVotesCast;
  }

  // 2. Voting Consistency: Jumlah pemilih (hasVoted == true) == total suara masuk
  function echidna_2_voting_consistency() public view returns (bool) {
    uint256 trueVoters = 0;
    for (uint256 i = 0; i < knownVoters.length; i++) {
      if (hasVoted[knownVoters[i]]) {
        trueVoters++;
      }
    }
    return trueVoters == totalVotesCast;
  }

  // 3. Monotonicity: totalVotesCast harus selalu bertambah/tetap
  function echidna_3_monotonicity() public view returns (bool) {
    return !monotonicity_violated;
  }

  // 4. Anti Double Voting: Tidak boleh ada pemilih menggandakan suara
  function echidna_4_anti_double_voting() public view returns (bool) {
    return echidna_2_voting_consistency();
  }

  // 5. Atomic Voting: Total suara HANYA bertambah jika fungsi vote sukses
  function echidna_5_atomic_voting() public view returns (bool) {
    return !atomic_voting_violated;
  }

  // 6. Upper Bound Limit: Suara per kandidat <= total suara
  function echidna_6_upper_bound_limit() public view returns (bool) {
    for (uint256 i = 0; i < knownCandidates.length; i++) {
      if (votesReceived[knownCandidates[i]] > totalVotesCast) {
        return false;
      }
    }
    return true;
  }

  // 7. Candidate Immutability: Suara kandidat tidak boleh berkurang
  function echidna_7_candidate_immutability() public view returns (bool) {
    return !candidate_immutability_violated;
  }
}
