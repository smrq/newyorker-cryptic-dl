import { readFile, readdir, mkdir, writeFile } from 'fs/promises';
import { parseArgs } from 'util';

import { fetchPuzzle } from './fetch.js';
import { parsePuzzle } from './parse.js';
import { urls } from './urls.js';

(async () => {
	const { values } = parseArgs({
		options: {
			fetch: { type: 'boolean' },
			parse: { type: 'boolean' },
		}
	});

	if (values.fetch) {
		await mkdir('data', { recursive: true });
		for (const url of urls) {
			console.log(`Fetching ${url}`);
			const { id, json } = await fetchPuzzle(url);
			const contents = JSON.stringify({ url, id, json });
			await writeFile(`data/${id}.json`, contents, 'utf-8');
		}
	}

	if (values.parse) {
		await mkdir('ipuz', { recursive: true });
		const infiles = await readdir('data');
		for (const infile of infiles) {
			const json = await readFile(`data/${infile}`, 'utf-8');
			const puzzle = JSON.parse(json);
			console.log(`Parsing ${puzzle.url}`);
			const parsed = parsePuzzle(puzzle);
			const outfile = `${parsed.date} ${parsed.title.replace(/:/g, '')}.ipuz`;
			await writeFile(`ipuz/${outfile}`, JSON.stringify(parsed), 'utf-8');
		}
	}
})();
