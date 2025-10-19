export function parsePuzzle(puzzle) {
	const sections = parseSections(puzzle.json.data);
	return {
		version: 'http://ipuz.org/v2',
		kind: ['http://ipuz.org/crossword/crypticcrossword'],
		publisher: 'The New Yorker',
		url: puzzle.url,
		uniqueid: puzzle.id,
		title: sections.Metadata.title,
		author: sections.Metadata.author,
		date: sections.Metadata.date,
		dimensions: {
			width: parseInt(sections.Metadata.width, 10),
			height: parseInt(sections.Metadata.height, 10),
		},
		puzzle: sections.Design,
		solution: sections.Grid,
		clues: sections.Clues,
	};
}

function parseSections(text) {
	const sectionsText = text.split(/## (.+?)\n/).slice(1);
	const sections = {};
	for (let i = 0; i < sectionsText.length; i += 2) {
		const section = sectionsText[i];
		const sectionText = sectionsText[i+1].trim();
		sections[section] = parseSection(section, sectionText);
	}
	return sections;
}

function parseSection(section, sectionText) {
	switch (section) {
		case 'Metadata': return parseMetadata(sectionText);
		case 'Grid': return parseGrid(sectionText);
		case 'Clues': return parseClues(sectionText);
		case 'Design': return parseDesign(sectionText);
		default: return sectionText;
	}
}

function parseMetadata(text) {
	const metadata = {};
	for (let line of text.split('\n')) {
		const [k, ...v] = line.split(': ');
		metadata[k] = v.join(': ');
	}
	return metadata;
}

function parseGrid(text) {
	return text.split('\n').map(line => line.split(''));
}

function parseClues(text) {
	const clues = [...text.matchAll(/(.)(.+?)\. (.+) ~ (.+)(?:\n\1\2 \^revealer: (.+))?/g)].map(clue => ({
		direction: clue[1],
		number: parseInt(clue[2], 10),
		clue: clue[3],
		answer: clue[4],
		explanation: clue[5],
	}));

	if (clues.length === 0) {
		throw new Error('no clues found!');
	}

	return {
		Across: clues.filter(c => c.direction === 'A').map(({ direction, ...rest }) => ({ ...rest })),
		Down: clues.filter(c => c.direction === 'D').map(({ direction, ...rest }) => ({ ...rest })),
	};
}

function parseDesign(text) {
	const [styleText, gridText] = text.split('\n\n');
	const styles = { '.': '' };
	for (const line of styleText.split('\n').slice(1, -1)) {
		const [_, key, bars] = line.match(/^(.+?) {(.+)}$/);
		styles[key] = bars.split('; ')
			.map(def => def.match(/bar-(left|top): true/)[1])
			.map(side => side[0].toUpperCase())
			.join('');
	}

	let n = 1;
	const design = gridText.split('\n').map(line =>
		line.split('').map(key => {
			const cell = { cell: 0 };
			const bars = styles[key];
			if (bars) {
				cell.style = { barred: bars };
			}
			return cell;
		})
	);
	for (let row = 0; row < design.length; ++row) {
		for (let col = 0; col < design[row].length; ++col) {
			if (isClueStart(design, row, col)) {
				design[row][col].cell = n++;
			}
		}
	}
	for (let row = 0; row < design.length; ++row) {
		for (let col = 0; col < design[row].length; ++col) {
			if (design[row][col].style == null) {
				design[row][col] = design[row][col].cell;
			}
		}
	}

	return design;
}

function isClueStart(design, row, col) {
	const isHorizontalStart = col === 0 || design[row][col].style?.barred?.includes('L');
	const isVerticalStart = row === 0 || design[row][col].style?.barred?.includes('T');

	const isHorizontalEnd = col === design[0].length - 1 || design[row][col+1].style?.barred?.includes('L');
	const isVerticalEnd = row === design.length - 1 || design[row+1][col].style?.barred?.includes('T');

	return (isHorizontalStart && !isHorizontalEnd) ||
		(isVerticalStart && !isVerticalEnd);
}
