function getRequests(orgId = 'demo') {
  const requests = [
    {
      id: 'REQ-SL-1',
      type: 'shared_load',
      title: 'Shared load offer - MV Coromandel Star',
      detail: '180 t free on SHA to MAA, sailing in 4 days.',
      tonnes: 180,
      sailingId: 'S-MAA-2',
    },
    {
      id: 'REQ-SL-2',
      type: 'shared_load',
      title: 'Shared load request - MV Vizag Pioneer',
      detail: '140 t of auto parts from NGB to VTZ.',
      tonnes: 140,
      sailingId: 'S-VTZ-1',
    },
  ];

  return requests.map(request => ({
    ...request,
    orgId,
    status: 'pending',
    seed: true,
  }));
}

module.exports = { getRequests };