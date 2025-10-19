export async function fetchPuzzle(puzzleUrl) {
	const htmlRes = await fetch(puzzleUrl);
	const html = await htmlRes.text();
	const id = html.match(/\"id\":\"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\"/)[1];
	const metaUrl = `https://puzzles-games-api.gp-prod.conde.digital/api/v1/games/${id}`

	const jsonRes = await fetch(metaUrl);
	const json = await jsonRes.json();
	return { id, json };
}
