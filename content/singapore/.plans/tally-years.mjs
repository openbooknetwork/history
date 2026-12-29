// The year each page's figures are from, for tally_year in its page.yaml. It is the year the claims give, which is
// often not the page's date: no census was taken in 1941, so the pages of the war show the estimate of 1939.
const YEARS = {
  'raffles-lands': 1819, 'the-straits-divided': 1824, 'the-straits-settlements': 1860, 'steam-tin-and-rubber': 1911,
  'a-base-without-a-fleet': 1938, 'landings-in-malaya': 1939, 'slim-river': 1939, 'singapore-besieged': 1939,
  'syonan-to': 1943, 'self-government': 1959, 'malaysia-and-separation': 1963, 'an-army': 1967, 'one-party': 1968,
  'factories-at-jurong': 1968, 'homes-to-buy': 1968, 'two-is-enough': 1972, 'clean-rivers': 1977,
  'a-model-for-others': 1978, 'english-in-schools': 1979, 'port-airport-and-metro': 1981, 'clean-government': 1986,
  'critics-in-court': 1987, 'after-lee': 2024,
};
export const yearOf = id => { if (!YEARS[id]) throw new Error(`${id}: no year for its tally`); return `tally_year: ${YEARS[id]}`; };
