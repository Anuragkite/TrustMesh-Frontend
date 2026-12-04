// src/services/proposalService.js
/**
 * ProposalService manages Client-initiated contract proposals.
 * 
 * Workflow:
 * 1. Client creates a project proposal with scope, budget, and milestones for a Freelancer.
 * 2. Freelancer receives notification / alert in their dashboard.
 * 3. Freelancer reviews, accepts as-is or modifies milestones, and executes POST /api/v1/contracts
 *    (satisfying Spring Security's hasRole('FREELANCER') without backend modifications).
 */

const STORAGE_KEY = 'tm_contract_proposals';

export const proposalService = {
  // Get all proposals
  getAll: () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  // Get proposals for a specific freelancer (by ID or name)
  getForFreelancer: (freelancerId, freelancerName) => {
    const list = proposalService.getAll();
    return list.filter((p) => {
      if (p.freelancerId && freelancerId && String(p.freelancerId) === String(freelancerId)) {
        return true;
      }
      if (p.freelancerName && freelancerName && p.freelancerName.toLowerCase() === freelancerName.toLowerCase()) {
        return true;
      }
      // If broadcast/unassigned or general
      return !p.freelancerId && !p.freelancerName;
    });
  },

  // Get proposals sent by a specific client
  getForClient: (clientTmCode) => {
    const list = proposalService.getAll();
    return list.filter((p) => p.clientTmCode === clientTmCode);
  },

  // Create a new client-proposed contract
  createProposal: ({
    freelancerId,
    freelancerName,
    clientTmCode,
    clientName,
    companyName,
    title,
    description,
    totalAmount,
    milestones,
  }) => {
    const list = proposalService.getAll();
    const newProposal = {
      id: 'prop_' + Date.now(),
      freelancerId,
      freelancerName,
      clientTmCode,
      clientName: clientName || companyName || 'Client Partner',
      companyName,
      title,
      description,
      totalAmount: Number(totalAmount) || 0,
      milestones: milestones || [],
      status: 'PENDING_FREELANCER_ACCEPTANCE', // PENDING_FREELANCER_ACCEPTANCE, ACCEPTED, DECLINED
      createdAt: new Date().toISOString(),
    };
    list.unshift(newProposal);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    return newProposal;
  },

  // Update proposal status (ACCEPTED, DECLINED)
  updateStatus: (proposalId, status, contractId = null) => {
    const list = proposalService.getAll();
    const idx = list.findIndex((p) => p.id === proposalId);
    if (idx !== -1) {
      list[idx].status = status;
      if (contractId) list[idx].contractId = contractId;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
  },
};
