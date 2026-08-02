const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('Voting Smart Contract', function () {
  let Voting;
  let votingContract;
  let owner;
  let addr1;
  let addr2;
  let addrs;

  beforeEach(async function () {
    // Get the ContractFactory and Signers here.
    Voting = await ethers.getContractFactory('Voting');
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();

    // To deploy our contract, we just have to call Voting.deploy() and await
    // its deployment.
    votingContract = await Voting.deploy();
  });

  describe('Deployment', function () {
    it('U-01: Should set the initial total votes cast to 0', async function () {
      expect(await votingContract.getTotalVotesCast()).to.equal(0);
    });

    it('U-02: Should show that the owner has not voted yet', async function () {
      expect(await votingContract.hasAddressVoted(owner.address)).to.equal(
        false
      );
    });
  });

  describe('Voting Process', function () {
    it('U-03: Should record a vote and increment total votes cast', async function () {
      const candidateId = 1;
      await votingContract.connect(addr1).vote(candidateId);

      expect(await votingContract.getTotalVotesCast()).to.equal(1);
      expect(await votingContract.getVotes(candidateId)).to.equal(1);
      expect(await votingContract.hasAddressVoted(addr1.address)).to.equal(
        true
      );
    });

    it('U-04: Should emit Voted event upon successful voting', async function () {
      const candidateId = 2;
      await expect(votingContract.connect(addr1).vote(candidateId))
        .to.emit(votingContract, 'Voted')
        .withArgs(addr1.address, candidateId);
    });

    it('U-05: Should allow multiple different addresses to vote for different candidates', async function () {
      await votingContract.connect(addr1).vote(1);
      await votingContract.connect(addr2).vote(2);
      await votingContract.connect(addrs[0]).vote(1);

      expect(await votingContract.getTotalVotesCast()).to.equal(3);
      expect(await votingContract.getVotes(1)).to.equal(2);
      expect(await votingContract.getVotes(2)).to.equal(1);
    });
  });

  describe('Voting Restrictions (Anti-Double Voting)', function () {
    it('U-06: Should fail if the same address tries to vote twice', async function () {
      const candidateId = 1;
      await votingContract.connect(addr1).vote(candidateId);

      // Attempt to vote again should be reverted
      await expect(votingContract.connect(addr1).vote(2)).to.be.revertedWith(
        'Already voted'
      );

      // Total votes should still be 1
      expect(await votingContract.getTotalVotesCast()).to.equal(1);
    });
  });

  describe('View Functions Accuracy', function () {
    it('U-07: Should return correct candidate votes using getVotes()', async function () {
      await votingContract.connect(addr1).vote(1);
      await votingContract.connect(addr2).vote(1);

      expect(await votingContract.getVotes(1)).to.equal(2);
      expect(await votingContract.getVotes(2)).to.equal(0);
    });

    it('U-08: Should return correct status using hasAddressVoted()', async function () {
      await votingContract.connect(addr1).vote(1);

      expect(await votingContract.hasAddressVoted(addr1.address)).to.equal(
        true
      );
      expect(await votingContract.hasAddressVoted(addr2.address)).to.equal(
        false
      );
    });
  });

  describe('System Integrity & Aggregation', function () {
    it('U-09: Should accurately track cumulative total votes after multiple rounds', async function () {
      // Simulate multiple voters
      await votingContract.connect(addr1).vote(1);
      await votingContract.connect(addr2).vote(2);
      await votingContract.connect(addrs[0]).vote(3);
      await votingContract.connect(addrs[1]).vote(1);
      await votingContract.connect(addrs[2]).vote(2);

      const total = await votingContract.getTotalVotesCast();
      expect(total).to.equal(5);
    });

    it('U-10: Should ensure voting for one candidate does not affect others (Data Isolation)', async function () {
      await votingContract.connect(addr1).vote(1);

      expect(await votingContract.getVotes(1)).to.equal(1);
      expect(await votingContract.getVotes(2)).to.equal(0);
      expect(await votingContract.getVotes(99)).to.equal(0);
    });
  });
});
