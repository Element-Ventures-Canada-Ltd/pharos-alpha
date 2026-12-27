/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// An address is not an owner. About 1,400 organizations came from contract lists and company registers that say where they are, not who controls them
// (Gartner Canada and SpaceX Canada among them). They read "owner not known yet", never green, until a source names the owner.
REG.o.forEach(o => {
  if (o.t === 'company' && (/says nothing about any supply relationship, ownership or control/.test(o.d || '') || /legal form .* in the company name/i.test(o.cb || ''))) { o.kr = o.k; o.k = 'un'; }
  if (o.id === 'e:0721') { o.k = 'al'; o.c = 'DE'; } // same institute as e:0911, which names Germany
  if (o.n === 'Spacex Canada Corp.') o.n = 'SpaceX Canada Corp.';
  if (o.n === 'Isar Aerospace SE') { o.k = 'al'; o.c = 'DE'; }
});
