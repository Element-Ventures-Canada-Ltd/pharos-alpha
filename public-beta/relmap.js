/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Runs right after merge.js. (1) Files records under the right type. (2) Says what each "related" link is: link[4] is a phrase that reads "from … to".
// (3) Takes rating and grading words out of record text. Phrases come from what the records state; where nothing on file says it, the link says so (link[5] = 1).
(function () {
  const O = REG.o, by = {}; O.forEach((o, i) => by[o.id] = i); const id = i => O[i].id, AL = REG.alias || {}, res = x => AL[x] || x;
  // ---- 1. types ----
  const T = {
    policy: ['reg:reg-aca', 'reg:reg-epa', 'reg:reg-ica', 'reg:reg-us', 'e:0787', 'rt:s-critical-minerals-strategy-progress-update'], agreement: ['reg:escp-award'],
    bottleneck: ['reg:ck-am', 'reg:ck-raw', 'reg:ck-brg', 'reg:ck-adv', 'reg:ck-sim', 'reg:dg1', 'reg:dg2'], 'occupation/crew': ['reg:occ02', 'reg:occ04', 'reg:occ05', 'reg:occ13', 'reg:rdw14', 'reg:rdw16'],
    part: ['reg:rdx-tp'], 'government body': ['e:0809', 'rt:township-ignace', 'rt:city-whitehorse', 'rt:municipality-saint-michel-des-saints', 'rt:g7-critical-minerals-production-alliance'], indicator: ['reg:cov-public'],
    project: ['rt:british-columbia-yukon-grid-connect', 'rt:alberta-british-columbia-intertie-restoration', 'rt:alberta-saskatchewan-intertie', 'rt:saskatchewan-manitoba-intertie-expansion', 'rt:prince-edward-island-new-brunswick-interconnecti', 'rt:wasoqonatl-nova-scotia-new-brunswick-reliability', 'rt:red-chris-mine', 'rt:schaft-creek', 'rt:mcilvenna-bay-matawinie-crawford-sisson-red-chri'] };
  Object.keys(T).forEach(t => T[t].forEach(x => { if (by[x] != null) O[by[x]].t = t; }));
  { const f = O[by['gov:fin']], p = O[by['prog:b26-34']]; if (f && p) f.s = (p.s || []).slice(); }

  // ---- 2. relationships ----
  // one line per pair: from > to | phrase. "from <phrase> to" reads as a sentence.
  const PAIRS = `
reg:prog-escp-p>reg:escp-award|led to the award of
e:0004>reg:escp-award|won
e:0001>reg:prog-escp-p|is a contractor on
e:0788>e:0789|shares a director with (made-up example)
e:0788>e:0790|shares a registered-office provider with (made-up example)
reg:reg-c28>e:0023|would set the launch rules for
reg:reg-epa>e:0023|would control exports by
e:0787>e:0023|would register, before it handles controlled goods,
reg:reg-ica>e:0023|could review a foreign takeover of
reg:reg-ica>e:0017|is the review that covers foreign control of
reg:reg-aca>e:0023|lists the countries that need a permit for any export by
reg:reg-us>e:0023|would follow US-origin parts and technology used by
reg:dg1>reg:occ13|is a gap in the role of
reg:dg2>reg:occ05|is a gap in the role of
reg:dg2>reg:occ04|is a gap in the role of
e:0001>e:0004|is a fellow contractor on ESCP-P with
e:0004>e:0810|would buy launches from the market that includes
e:0012>e:0040|has a long-term parts agreement, to 2034, with
e:0025>e:0081|has a 10-year launch complex agreement with
e:0025>e:0024|has a launch agreement with
e:0098>e:0810|competes in launch with
e:0745>e:0098|hosted the event that announced the spaceport agreement of
e:0809>e:0004|includes NORAD, whose renewal drives the project won by
e:0006>e:0810|would buy launches from the market that includes
e:0081>e:0811|has a spaceport agreement linked to the submarine selection of
e:0806>e:0745|is a fellow space advocacy body to
e:0801>e:0098|is building a turbopump production line for
e:0740>e:0098|received a strategic investment from
e:0009>e:0098|has a ground-station agreement with
e:0010>e:0001|supplies satellite control systems to
e:0822>e:0799|won a court injunction against
e:0830>e:0831|agreed to sell its Brampton plant to
e:0795>e:0796|is a named partner in Project Arrow, led by
e:0043>e:0796|is a named partner in Project Arrow, led by
e:0796>e:0798|planned a land-systems joint venture with
e:0798>jur:KR|is a company from
e:0798>e:0811|lost the submarine contract to
e:0797>jur:JP|has its parent companies in
e:0098>e:0730|is a corporate partner of
e:0730>e:0804|has its technician certificate accredited by
e:0815>e:0816|competes with
rt:cnpc>rt:petrochina|is the parent of
rt:tc-energy>rt:coastal-gaslink|co-owns and operates
rt:exxonmobil>rt:imperial-oil|is the controlling shareholder of
rt:newcrest-mining>co:newmont|was acquired by
rt:todd>co:northcliff|owns 82% of
rt:vital-metals>e:0742|sends rare-earth concentrate to Saskatoon, home of
rt:energy-fuels>e:0034|sells rare-earth carbonate to
rt:teck-resources>rt:galore-creek-mining|owns 50% of
co:newmont>rt:galore-creek-mining|is the other named owner of
rt:synthos-green-energy>co:gevh|works on the reactor design of
rt:qikiqtaaluk>rt:nunavut-nukkiksautiit|is the parent of
rt:ifm-investors>co:gct|owns 37.5% of
rt:omnitrax>co:agg|sold the port and railway, in 2018, to
rt:unnamed-private-investors>co:wkrc|holds private equity in
rt:cadence>rt:alto|is the private developer partner of
rt:cdpq-infra>rt:cadence|is a member of
rt:keolis>rt:cadence|is a member of
rt:sncf-voyageurs>rt:cadence|is a member of
rt:air>rt:cadence|is a member of
rt:cadence-members>rt:private-partner-consortium|could bid to be the
rt:ellisdon-and-aecom>rt:private-partner-consortium|could bid to be the
e:0719>reg:prog-escp-p|leads the purchase for
reg:sh-2>reg:prog-escp-p|is the military user behind
reg:sh-1>e:0025|has a 10-year, C$200M spaceport lease with
reg:sh-1>e:0098|signed a C$20M spaceport agreement with
reg:sh-2>e:0098|was quoted in the release that announced the agreement with
reg:sh-3>e:0098|gave Launch the North funding to
reg:sh-3>e:0023|gave Launch the North funding to
reg:sh-3>e:0024|gave Launch the North funding to
reg:sh-3>e:0006|contracted optical links between satellites from
reg:sh-4>e:0025|is the military tenant at the spaceport of
e:0719>e:0001|awarded ESCP-P and Surveillance of Space 2 work to
e:0719>e:0004|awarded the C$2.3B ESCP-P contract to
e:0746>e:0001|gave a ground-system concept contract to
e:0746>e:0024|supports the technology work of
reg:sh-10>e:0025|is the launch regulator for
reg:sh-10>e:0098|is the launch regulator for
reg:sh-11>e:0025|is the export-control regulator for
reg:sh-13>e:0023|invested C$6.2M in
reg:sh-14>e:0098|funded a turbopump line for
reg:sh-14>e:0801|funded the turbopump line of
reg:sh-15>e:0098|gave C$1M in spaceport funding to
reg:sh-18>e:0025|approved tax credits for, and leases Crown land to,
reg:sh-19>e:0098|funds, and is the host province of,
reg:sh-47>jur:JP|invited, in May 2026,
reg:sh-47>jur:KR|invited, in May 2026,
reg:sh-47>jur:AU|invited, in May 2026,
e:0807>e:0809|is in the same national government as
e:0814>e:0025|was the source of the rocket dropped in 2024 by
reg:sh-20>e:0024|gave C$10M in propulsion funding to
reg:sh-20>e:0001|is the host province of the Montréal satellite plant of
reg:sh-71>e:0098|funded, through its innovation centre, the engine lab of
reg:sh-74>e:0012|gave C$17M for machining and testing to
reg:sh-66>e:0025|gave a C$10M credit facility to
reg:sh-17>e:0006|gave C$7M to
reg:sh-17>e:0725|gave C$10M to
reg:sh-17>e:0740|gave C$3M, repayable, to
reg:sh-75>e:0005|co-hosted the forum that announced the ventures arm of
reg:sh-5>e:0815|asked the market for a control tower, a field that includes
reg:sh-5>e:0816|asked the market for a control tower, a field that includes
reg:sh-5>e:0817|asked the market for a control tower, a field that includes
rt:government>co:tmc|owns
rt:qikiqtani-inuit-association>rt:qikiqtaaluk|owns
rt:41-first-nations-and-northern-community-sharehol>co:agg|are shareholders in
rt:proposed-manitoba-crown-indigenous>co:agg|is proposed as a co-owner with
rt:kitikmeot-inuit-association>co:wkrc|holds equity in
e:0800>e:0812|has a UK arm on a hypersonics framework of
e:0809>e:0746|is a partner agency of
jur:JP>reg:sh-1|has defence information and equipment agreements with Canada, which bear on
jur:KR>reg:sh-1|has a classified information agreement with Canada, which bears on
e:0023>reg:sh-13|received C$6.2M from
e:0005>e:0746|has a ground-system concept contract from
e:0001>e:0746|has a ground-system concept contract from
e:0008>reg:sh-2|has supplied space-surveillance data to
e:0825>reg:sh-7|publicly welcomed
e:0824>reg:sh-7|asked, before the 2025 budget, for
e:0827>reg:sh-20|speaks for the aerospace cluster to
e:0007>reg:sh-66|raised money with support from
e:0132>reg:sh-68|sold sensors through
e:0340>reg:sh-71|has a plant in the province run by
e:0829>reg:sh-71|has a plant in the province run by
e:0830>reg:sh-71|has plants in the province run by
e:0831>reg:sh-1|is a finalist in a vehicle competition of
e:0828>reg:sh-5|holds a supply-chain services contract with
e:0817>reg:sh-5|sells advice in the control tower market opened by
rt:deme-concessions-wind-n-v>reg:sh-18|is a prequalified offshore-wind bidder with
rt:jan-nul>reg:sh-18|is a prequalified offshore-wind bidder with
rt:ming-yang-smart-energy>reg:sh-18|is a prequalified offshore-wind bidder with
rt:northland-power>reg:sh-18|is a prequalified offshore-wind bidder with
rt:simply-blue-energy>reg:sh-18|is a prequalified offshore-wind bidder with
rt:hanwha-ocean-q-energy-france-sas-consortium>reg:sh-18|is a prequalified offshore-wind bidder with
rt:dp-energy-enterprize-energy-atlantic-nova-east-w>reg:sh-18|is a prequalified offshore-wind bidder with
rt:class-winning-bidders>reg:sh-18|would hold offshore-wind leases from
reg:sh-1>e:0719|makes its major purchases through
reg:sh-1>reg:sh-2|is the parent department of
reg:sh-1>reg:sh-3|is the parent department of
reg:sh-2>reg:sh-4|is a division of
reg:sh-2>reg:sh-3|is in the same department as
reg:sh-2>reg:sh-47|attended meetings of
e:0719>e:0754|is hosted, during its transition, by
reg:sh-7>reg:sh-9|commits to reform the industrial benefits run by
e:0746>reg:sh-55|subscribes to programmes of
reg:sh-11>e:0808|is settling the launch safeguards agreement with
reg:sh-16>reg:sh-1|holds to account
reg:sh-16>e:0719|holds to account
e:0805>reg:sh-1|publishes policy advice for
e:0805>reg:sh-11|publishes policy advice for
reg:sh-47>e:0812|received a letter of intent, in 2024, from
reg:sh-48>reg:sh-47|sits in the same NATO space effort as
e:0814>reg:sh-1|signed a drone co-production agreement with Canada, which bears on
reg:sh-17>reg:sh-15|is delivered in Atlantic Canada by
reg:sh-67>reg:sh-1|is a programme of
reg:sh-47>gov:nspa|is financed through
reg:sh-3>prog:borealis|hosts the joint programme office of
gov:ussf-jco>prog:nato-gdm|launched, with NATO,
gov:spacenet>prog:nato-gdm|brought companies into
reg:sh-48>prog:diana|is the record that groups NATO's innovation bodies, including
prog:nato-gdm>reg:sh-47|is a sister NATO space programme to
prog:borealis>reg:obj-mlv-2030|could fund work toward
prog:cspo>prog:fvey-isr|shares member nations with
reg:pr-sovereign-manoeuvre>reg:sh-2|is a principle defined by
reg:pr-sovereign-launch>reg:sh-1|is a principle stated by the minister of
reg:obj-mlv-2030>reg:ma-launch|is a test case for
reg:pe-content-vs-control>reg:pol-itb|is our analysis of
mpo:pathways-plus>mpo:west-coast-oil|is the carbon-capture project paired with
draft:timmins-gcc>bn:skilled-workforce|would ease
draft:timmins-ai>reg:ck-sim|would ease
draft:timmins-mlv>reg:obj-mlv-2030|is a proposed way to meet
seg:isr>sys:wayfinder|is the market that could use
seg:isr>reg:obj-mlv-2030|supplies the payload in
rt:class-rare-earth-permanent-magnets-for-direct-dr>part:TP-980|is the class of input that includes
reg:hs-mag>part:TP-980|is the trade code for
rt:class-permanent-magnet-makers>reg:hs-mag|makes
rt:class-stainless-steel-and-alloy-makers>line:mlv-1.1.1.1.30|makes the kind of steel in
rt:cryogenic-heat-exchangers>bn:cryogenic-bearings|shares very-low-temperature know-how with
rt:host-first-nations-near-darlington>mpo:darlington|are candidate host nations for
e:0046>line:mlv-1.1.2.1|makes aluminium, the base metal of
reg:sh-2>reg:ms-mlv|is the military space user waiting on
reg:prog-escp-p>reg:ms-mlv|includes satellites that could fly on
reg:fac-hc>reg:ms-mlv|is the workforce needed for
reg:fac-t30>reg:ms-mlv|is an earlier target for
reg:fac-hc>reg:fac-gap|is compared with today's workforce to find
reg:fac>reg:sh-2|names as a possible stakeholder
reg:ms-mlv>reg:crc-tp|waits on
reg:wf-crc>reg:crc-tp|is the lead-time comparison for
reg:wf-ns>reg:ns-tp|is the lead-time comparison for
reg:wf-rdx>reg:rdx-tp|is the lead-time comparison for
reg:ck-am>reg:crc-tp|bears on
reg:ck-raw>reg:crc-mt|bears on
reg:ck-brg>reg:crc-tp|bears on
reg:ck-adv>reg:crc-mt|bears on
reg:ck-sim>reg:crc-wf|bears on
e:0765>reg:veh-neutron|is developing
e:0765>reg:veh-electron|builds and flies
e:0764>reg:veh-terran-r|is developing
e:0063>reg:crc-tp|is a comparison for
e:0110>reg:crc-tp|is a comparison for
e:0245>reg:crc-tp|is a comparison for
e:0765>reg:crc-tp|is a comparison for
e:0764>reg:crc-tp|is a comparison for
e:0791>reg:fac-sim|is a possible stakeholder in
e:0792>reg:fac-sim|is a possible stakeholder in
e:0793>reg:fac-sim|is a possible stakeholder in
e:0005>reg:fac-sim|is a possible stakeholder in
e:0085>site:001|operates
e:0086>site:002|operates
e:0087>site:003|operates
e:0025>site:004|operates
e:0088>site:006|operates
e:0089>site:007|operates
reg:gov-caf>reg:obj-mlv-2030|is the military user behind
gov:mpo>pol:bca|works under
gov:mpo>mpo:interconnect|leads work on
reg:sh-47>reg:obj-forward-launch|is a model for
reg:ag-ca-sg-epf>jur:SG|is an agreement with
reg:ag-acafta>jur:SG|would cover
jur:SG>reg:grp-middle-powers|is a member of
prog:borealis>draft:timmins-ai|could fund
prog:borealis>mis:ESCP-P|could fund work toward
fac:diana-cove>prog:b26-21c|is the site of
fact:starlift-2026>reg:sh-47|is a financing step in
reg:fact-move-it-left>reg:prog-escp-p|counts among nine projects
gov:mpi>mpo:mackenzie-hwy|is set up to deliver projects such as
gov:mpi>mpo:taltson|is set up to deliver projects such as
co:gnwt>mpo:mackenzie-hwy|is the proponent of
co:gnwt>mpo:aesc|is a proponent of
co:gnwt>mpo:taltson|is the proponent of
co:tlicho>mpo:aesc|is a co-proponent of
co:ykdfn>mpo:aesc|is a co-proponent of
co:ykdfn>mpo:taltson|is a named partner in
co:wloN>mpo:dgr|is the host nation of
co:tahltan>mpo:red-chris|gives consent as decision partner on
co:tahltan>mpo:nw-corridor|leads, with partners,
co:nisgaa>mpo:ksi-lisims|is a co-proponent of
co:nisgaa>mpo:nw-corridor|is a named partner nation in
reg:sh-73>mpo:west-coast-oil|is the proponent of
reg:sh-73>mpo:alberta-hsr|is the province behind
reg:sh-73>mpo:pathways-plus|is the province that hosts
co:yukon>mpo:whitehorse-power|is the territory that hosts
co:yukon>mpo:nw-corridor|borders and takes part in
reg:sh-18>mpo:atlantic-energy|leads the Wind West part of
e:0749>mpo:critical-minerals|is the federal department for
co:mattagami>draft:timmins-sez|is proposed, with no contact yet, as proponent of
co:mattagami>mpo:crawford|has an early business and jobs agreement on
co:timmins>draft:timmins-sez|owns the airport proposed for
rt:haisla-nation>mpo:lng-canada-2|is the host nation of
reg:sh-72>mpo:ksi-lisims|is the province that assessed
reg:sh-72>mpo:nw-corridor|is the province that hosts
rt:impact-assessment-agency>mpo:ksi-lisims|supported the federal decision on
rt:impact-assessment-agency>mpo:dgr|is the federal assessor of
rt:alberta-petroleum-marketing-commission>mpo:west-coast-oil|is a co-owner of
rt:indigenous-communities>mpo:west-coast-oil|have been offered at least 10% of
rt:energy-regulator>mpo:west-coast-oil|is the likely federal regulator of
rt:government>mpo:pathways-plus|is the federal side of
rt:alberta-energy-regulator>mpo:pathways-plus|is the likely regulator of pipelines and storage for
rt:indigenous-partners>mpo:mcilvenna|have participation agreements on
rt:bc-environmental-assessment-office>mpo:red-chris|amended the environmental certificate of
rt:taykwa-tagamou-nation>mpo:crawford|is a partner and investor in
rt:matachewan-first-nation>mpo:crawford|has an early business and jobs agreement on
rt:flying-post-first-nation>mpo:crawford|has an early business and jobs agreement on
rt:wabun-tribal-council>mpo:crawford|negotiates for three First Nations on
rt:atikamekw-first-nation-manawan>mpo:matawinie|has agreements on
rt:wolastoqey-and-mi-kmaq-nations-new-brunswick>mpo:sisson|would be consulted on
rt:gitxsan>mpo:nw-corridor|is a named partner nation in
rt:gitanyow>mpo:nw-corridor|is a named partner nation in
rt:tsetsaut-skii-km-lax-ha>mpo:nw-corridor|is a named partner nation in
rt:nuclear-safety-commission>mpo:darlington|licenses
rt:nuclear-safety-commission>mpo:dgr|is the nuclear regulator of
rt:lheidli-t-enneh-first-nation>mpo:nctl|is a named partner nation in
rt:partner-first-nations-along-route>mpo:nctl|have an option to co-own
rt:government-nunavut>mpo:iqaluit-hydro|supports, and owns the utility served by,
rt:deninu-k-first-nation>mpo:taltson|was a named partner, reported to have withdrawn support, in
rt:fort-resolution-m-tis-government>mpo:taltson|is a named partner in
rt:fort-smith-m-tis-council>mpo:taltson|is a named partner in
rt:hay-river-m-tis-government-council>mpo:taltson|is a named partner in
rt:utsel-k-e-dene-first-nation>mpo:taltson|is a named partner in
rt:northwest-territories-m-tis-nation>mpo:taltson|is a named partner in
rt:salt-river-first-nation>mpo:taltson|is a named partner in
rt:akaitcho-dene-first-nations>mpo:taltson|work together, under a 2021 agreement, on
rt:kwanlin-d-n-first-nation>mpo:whitehorse-power|was consulted on sites for
rt:ta-an-kw-ch-n-council>mpo:whitehorse-power|was consulted on, and owns land for,
rt:yukon-environmental-and-socio-economic-assessmen>mpo:whitehorse-power|assesses
rt:yukon-first-nations>mpo:whitehorse-power|could own part of
rt:nova-scotia-offshore-energy-regulator>mpo:atlantic-energy|runs the call for bids in
rt:mi-kmaw-communities-and-assembly-nova-scotia-mi>mpo:atlantic-energy|would be consulted on
rt:innu-labrador>mpo:labrador-trough|could co-invest in
rt:coast-guard>mpo:contrecoeur|shares responsibility for the water side of
rt:fisheries-and-oceans>mpo:contrecoeur|authorizes fisheries effects of
rt:mohawk-council-kahnawa-ke>mpo:contrecoeur|commented in the 2019 consultation on
rt:27-first-nations-with-mutual-benefit-agreements>mpo:rbt2|have consent and benefits agreements on
rt:27-first-nations-with-mutual-benefit-agreements>mpo:vancouver-gateway|have agreements with the port authority behind
rt:government-transport-and-major-projects-office>mpo:rbt2|oversees
reg:sh-10>mpo:vancouver-gateway|is the federal transport department for
reg:sh-10>mpo:alto|is the federal transport department for
reg:sh-74>mpo:churchill-plus|is the province that hosts
rt:mackenzie-valley-environmental-impact-review-boa>mpo:mackenzie-hwy|assesses
rt:pehdzeh-ki-first-nation>mpo:mackenzie-hwy|has a workplan on, and territory crossed by,
rt:nunavut-impact-review-board>mpo:grays-bay|assesses
rt:management-boards>mpo:aesc|assess
rt:indigenous-communities-along-corridor>mpo:alto|are being consulted on
rt:indigenous-nations-along-corridor>mpo:alberta-hsr|could be partners in
rt:government>mpo:alberta-hsr|is the federal side of
co:lng-canada>mpo:lng-canada-2|is the joint venture behind
rt:lng-development>mpo:lng-canada-2|owns and operates
rt:shell>mpo:lng-canada-2|owns 40% of, and leads,
rt:petronas>mpo:lng-canada-2|owns 25% of
rt:petrochina>mpo:lng-canada-2|owns 15% of
rt:mitsubishi>mpo:lng-canada-2|owns 15% of
rt:kogas>mpo:lng-canada-2|owns 5% of
co:opg>mpo:darlington|owns and is building
co:mpa>mpo:contrecoeur|is the port authority behind
co:foran>mpo:mcilvenna|is developing
rt:eldorado-gold>mpo:mcilvenna|owns and operates, since April 2026,
co:newmont>mpo:red-chris|operates
co:imperial-metals>mpo:red-chris|owns 30% of
co:bc-hydro>mpo:nctl|is the utility building
co:western-lng>mpo:ksi-lisims|is a co-proponent of
rt:rockies-lng-partnership>mpo:ksi-lisims|is a co-proponent of
e:0769>mpo:crawford|is developing
e:0782>mpo:matawinie|is developing
rt:municipality-saint-michel-des-saints>mpo:matawinie|is the host community of
co:northcliff>mpo:sisson|is developing
co:wkrc>mpo:grays-bay|is the proponent of
co:nwmo>mpo:dgr|is developing
rt:township-ignace>mpo:dgr|is the host municipality of
co:tmc>mpo:west-coast-oil|is in the owner group of
co:pembina>mpo:west-coast-oil|owns 10% of
co:vfpa>mpo:rbt2|is the port authority behind
co:vfpa>mpo:vancouver-gateway|is the port authority behind
co:gct>mpo:rbt2|has an agreement with the port authority on
co:alto>mpo:alto|is delivering
rt:alto>mpo:alto|is the project authority for
co:hq>mpo:labrador-trough|is a utility partner in
co:nlh>mpo:labrador-trough|is a utility partner in
co:pathways>mpo:pathways-plus|is the proponent of
co:agg>mpo:churchill-plus|owns the port and railway behind
rt:cenovus-energy>mpo:pathways-plus|is a member of the group behind
rt:conocophillips>mpo:pathways-plus|is a member of the group behind
rt:imperial-oil>mpo:pathways-plus|is a member of the group behind
rt:suncor-energy>mpo:pathways-plus|is a member of the group behind
e:0749>mpo:pathways-plus|is the federal energy department for
e:0749>mpo:interconnect|is the federal energy department for
rt:g7-critical-minerals-production-alliance>mpo:critical-minerals|raises capital for
rt:cyclic-materials>mpo:critical-minerals|has rare-earth recycling deals under
rt:galore-creek-mining>mpo:critical-minerals|receives infrastructure funding under
rt:mcilvenna-bay-matawinie-crawford-sisson-red-chri>mpo:critical-minerals|are projects advanced by
rt:s-critical-minerals-strategy-progress-update>mpo:critical-minerals|reports progress on
rt:red-chris-mine>mpo:nw-corridor|is a named mine in
rt:galore-creek-mining>mpo:nw-corridor|receives infrastructure funding under
rt:skeena-resources>mpo:nw-corridor|has a candidate mine along
rt:schaft-creek>mpo:nw-corridor|is a candidate copper project along
rt:nunavut-nukkiksautiit>mpo:iqaluit-hydro|leads
rt:northwest-territories-power>mpo:taltson|runs the existing plant next to
rt:yukon-energy>mpo:whitehorse-power|is the proponent of
rt:city-whitehorse>mpo:whitehorse-power|plans the south site of
rt:yukon-development>mpo:whitehorse-power|is the likely parent of the utility behind
rt:british-columbia-yukon-grid-connect>mpo:interconnect|is a named power link in
rt:alberta-british-columbia-intertie-restoration>mpo:interconnect|is a named power link in
rt:alberta-saskatchewan-intertie>mpo:interconnect|is a named power link in
rt:saskatchewan-manitoba-intertie-expansion>mpo:interconnect|is a named power link in
rt:prince-edward-island-new-brunswick-interconnecti>mpo:interconnect|is a named power link in
rt:wasoqonatl-nova-scotia-new-brunswick-reliability>mpo:interconnect|is a named power link in
rt:dp-world>mpo:contrecoeur|designs and will operate the land side of
rt:fednav>mpo:churchill-plus|is a shipping partner studying year-round use of
rt:port-antwerp-bruges-international>mpo:churchill-plus|is a new partner in`;
  const P = {}; PAIRS.trim().split('\n').forEach(l => { const [k, v] = l.split('|'), [a, b] = k.split('>'); P[res(a) + '>' + res(b)] = v; });
  // the rest follow from the kinds of record at each end, or from a field on the record itself
  const org = s => String(s || '').toLowerCase().replace(/\(.*?\)|[^a-z0-9 ]/g, ' ').split(' ').filter(w => w.length > 2 && !/^(the|and|canada|canadian|inc|ltd)$/.test(w));
  const lead = { 'prog:b26-28d': 1, 'prog:b26-28g': 1, 'prog:b26-12': 1, 'prog:b26-07': 1, 'prog:b26-28f': 1, 'prog:b26-27': 1, 'prog:b26-28e': 1, 'prog:b26-05': 1, 'prog:b26-22a': 1, 'prog:b26-11': 1, 'prog:b26-03': 1, 'prog:b26-13': 1, 'prog:b26-28': 1, 'prog:b26-23': 1, 'prog:b26-10': 1, 'prog:b26-22b': 1, 'prog:b26-02': 1, 'prog:b26-33': 1, 'prog:b26-60': 1, 'prog:b26-50': 1, 'prog:b26-37': 1, 'prog:b26-49': 1 }; // budget lines with more than one lead
  const KIND = {
    'material/input>material/input': (a, b) => /^reg:fam-/.test(b.id) && 'belongs to',
    'part>chain role': () => 'is made by the kind of supplier called',
    'occupation/crew>part': (a, b) => /Workforce/.test(b.n) ? 'is a role in' : 'is a role that works on',
    'jurisdiction>company': () => 'is the country on record for', 'jurisdiction>government body': () => 'is the country of',
    'jurisdiction>programme': (a, b) => /cspo/.test(b.id) ? 'is a member nation of' : 'is one of the five countries in',
    'project>government body': (a, b) => b.id === 'gov:mpo' && 'is on the project list of',
    'project>policy': (a, b) => b.id === 'pol:bca' && 'is listed under',
    'project>programme': () => 'is funded or advanced under',
    'government body>programme': (a, b) => /^prog:(b26|ctx)/.test(b.id) && (lead[b.id] ? 'is one of the lead departments for' : 'is the lead department for'),
    'company>programme': (a, b) => b.id === 'prog:diana' && 'was chosen for the 2027 group of',
    'programme>mission area': () => 'serves', 'mission area>government body': () => 'is a responsibility of',
    'facility>occupation/crew': () => 'would train for the role of', 'risk card>company': () => 'sets out risks for',
    'facility>company': (a, b) => a.id === 'reg:fac' && 'names as a possible stakeholder',
    'chain role>chain role': () => 'could be a kind of', 'material/input>company': (a, b) => a.id === 'reg:pool' && 'is hired from by' };
  KIND['person>company'] = KIND['person>jurisdiction'] = KIND['person>government body'] = (p, b) => { const x = p.x || {}; if (!x.role_title) return null; const t = x.role_title, w = org(x.organisation), h = org(b.n + ' ' + (b.al || []).join(' ')), dup = /TMMC|Honda/.test(t), here = !w.length || /cadsi/i.test(x.organisation) || (b.n.match(/ULA|SSC|SDA/) && /United Launch|Space Systems Command|Space Development|US Space Force/.test(x.organisation)) || /Pivdenne|Armed Forces|Colibrium|Honeywell/.test(x.organisation) || w.some(z => h.includes(z)) || !w.some(z => z.length > 4);
    return /^not verified/i.test(p.n) ? `is an open entry (no name on file) for the post of ${t} at` : `is ${t.replace(/ to the Prime Minister/, '')}${dup ? ', on the record of' : b.t === 'jurisdiction' ? (', ' + x.organisation + ', in') : here ? (/;/.test(b.n) || /Colibrium|Armed Forces|Space Force|Space Systems|Space Dev/.test(x.organisation) ? ', ' + x.organisation + ', on the record of' : ' at') : ' of ' + x.organisation + ', on the record of'}`; };
  const NOT = 'is named together with', cnt = { said: 0, not: 0 };
  REG.l.forEach(l => { if (l[2] !== 'related') return; const a = O[l[0]], b = O[l[1]], k = KIND[a.t + '>' + b.t], v = P[a.id + '>' + b.id] || (k && k(a, b)); l[3] = l[3] || 'U'; if (v) { l[4] = v; cnt.said++; } else { l[4] = NOT; l[5] = 1; cnt.not++; } });
  REG.said = cnt;
  // the wording of a link, for every screen: by both ends, because two records can be tied in more than one way
  const G = {}; REG.l.forEach(l => { if (l[4]) G[l[0] + '>' + l[1]] = l; });
  window.RELN = { NOT, get: (a, b) => G[a + '>' + b] || null, say: (i, j) => { const l = G[i + '>' + j]; return l ? { t: l[4], open: !!l[5], out: 1 } : (G[j + '>' + i] ? { t: G[j + '>' + i][4], open: !!G[j + '>' + i][5], out: 0 } : null); }, add: l => { REG.l.push(l); if (l[4]) G[l[0] + '>' + l[1]] = l; },
    // every link of one record, each as a sentence
    box: i => { const W = { could_supply: 'is named as a possible source for', supplies: 'supplies', part_of: 'is part of', child_of: 'is part of', feeds: 'feeds', funds: 'funds', gates: 'holds back', owns: 'owns', staffs: 'staffs', located_at: 'is located at' };
      const L = REG.l.filter(l => l[0] === i || l[1] === i).map(l => { const out = l[0] === i, o = O[out ? l[1] : l[0]], v = l[4] || W[l[2]] || l[2].replace(/_/g, ' '); return { o, v, out, open: l[5], r: l[5] ? 2 : l[2] === 'could_supply' ? 1 : 0 }; }).sort((a, b) => a.r - b.r); if (!L.length) return '';
      const row = x => `<div data-obj="${esc(x.o.id)}" role="button" tabindex="0" style="cursor:pointer;padding:6px 0;border-top:1px solid #ECE9E1;font-size:13.5px;line-height:1.4">${x.out ? `<span style="color:#3E4A52">${esc(cap(x.v))}</span> <b style="font-weight:600">${esc(x.o.n)}</b>` : `<b style="font-weight:600">${esc(x.o.n)}</b> <span style="color:#3E4A52">${esc(x.v)} this</span>`}${x.open ? '<div style="font-size:12.5px;color:#A61C28">What joins them is not on file yet</div>' : ''}</div>`;
      return `<div data-rel-box style="padding:12px 16px 14px;border-top:1px solid #DAD5C8"><div class="h" style="font-size:15px;font-weight:700;margin-bottom:6px">How it is linked</div>${O[i].go ? `<div style="margin:2px 0 10px"><span class="btn" data-go="${O[i].go}" role="button" tabindex="0">Open the screen for it</span></div>` : ''}${L.slice(0, 6).map(row).join('')}${L.length > 6 ? `<details><summary style="cursor:pointer;font-size:13.5px;font-weight:600;padding:8px 0">${L.length - 6} more link${L.length > 7 ? 's' : ''}</summary>${L.slice(6, 200).map(row).join('')}${L.length > 200 ? `<div style="font-size:12.5px;color:#3E4A52;padding:6px 0">The first 200 are listed. Galaxy draws the rest.</div>` : ''}</details>` : ''}</div>`; } };

  // ---- 3. rating and grading words out of the text people read ----
  const CC = { US: 'the United States', JP: 'Japan', FR: 'France', DE: 'Germany', CN: 'China', NL: 'the Netherlands', RU: 'Russia', GB: 'the United Kingdom', SE: 'Sweden', KR: 'South Korea', IT: 'Italy', CH: 'Switzerland', NO: 'Norway', BE: 'Belgium', FI: 'Finland', LU: 'Luxembourg', IE: 'Ireland', ES: 'Spain', AU: 'Australia' };
  const cap = s => s && s[0].toUpperCase() + s.slice(1);
  const clean = s => { if (!s) return s; let t = String(s);
    t = t.replace(/Allied-controlled: US parent/g, 'US parent')
      .replace(/: unverified control, not rated/g, '').replace(/^Inferred: Same entity recorded in Backbone \([^)]*\) as (.*)$/, (m, c) => 'Matched to the same company on record as ' + c).replace(/^Inferred: /, '').replace(/\bInferred from\b/g, 'Worked out from').replace(/CDIR ownership inferred, not confirmed/, 'who runs the resilience programme is to be confirmed').replace(/brand-to-OEM link inferred/, 'maker worked out from the brand').replace(/supplier inferred/, 'supplier worked out from the product').replace(/Inferred from CRC job postings\. Not a CRC statement\./g, 'Read from CRC job postings. Not a CRC statement.')
      .replace(/,? ?\(?(?:our reading, )?tier (?:AS|AN|P|S|I)\b(?: \((?:self-assessed)\))?(, to verify)?\)?/g, (m, v) => (/our reading/.test(m) ? ' (our reading)' : v ? ' (to be checked)' : '')).replace(/, ?synthetic tier S/g, ', modelled').replace(/ \(inferred\)/g, ' (expected)').replace(/Parent inferred/g, 'Parent worked out from its group').replace(/Ownership split inferred, not verified/g, 'Ownership split to be confirmed')
      .replace(/\ballied\b(?= country\. Controlled)/g, 'allied').replace(/\s+([.,;)])/g, '$1').replace(/\(\s+/g, '(').replace(/ {2,}/g, ' ').trim();
    return t; };
  O.forEach(o => { ['n', 'd', 'cb', 'cc', 'st'].forEach(f => { if (typeof o[f] === 'string') o[f] = clean(o[f]); }); if (o.x && typeof o.x === 'object') Object.keys(o.x).forEach(k => { if (typeof o.x[k] === 'string') o.x[k] = clean(o.x[k]); }); });
  REG.clean = clean;
})();
