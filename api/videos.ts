import { queryCatalog } from '../lib/catalog.js';

export function GET(request: Request): Response {
  const { searchParams } = new URL(request.url);
  const result = queryCatalog({
    offset: searchParams.get('offset'),
    limit: searchParams.get('limit'),
    q: searchParams.get('q'),
    kind: searchParams.get('kind'),
  });

  return Response.json(result);
}
