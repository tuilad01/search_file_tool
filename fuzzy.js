const input = process.argv[2];
function fuzzyMatch(query, text) {
  query = query.toLowerCase();
  text = text.toLowerCase();

  let qi = 0;
  let ti = 0;

  while (qi < query.length && ti < text.length) {
    if (query[qi] === text[ti]) qi++;
    ti++;
  }
  return qi === query.length;
}


const result = fuzzyMatch(input, 'abcd');
console.log(result);
