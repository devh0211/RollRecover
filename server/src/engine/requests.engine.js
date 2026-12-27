function getRequests(orgId = 'demo') {
  const requests = [
    {
      id: 'REQ-SL-1',
      type: 'shared_load',
      title: 'Shared load offer · MV Coromandel Star',
      detail: '180 t free on SHA → MAA, sailing in 4 days. Co-loader pays ₹15,200 per tonne.',
      tonnes: 180,
      sailingId: 'S-MAA-2',
      cost: 180 * 15200,
    },
    {
      id: 'REQ-SL-2',
      type: 'shared_load',
      title: 'Shared load request · MV Vizag Pioneer',
      detail: '140 t auto parts from NGB → VTZ needs space on the next direct sailing.',
      tonnes: 140,
      sailingId: 'S-VTZ-1',
      cost: 140 * 15200,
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