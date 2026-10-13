import type { SourceReference } from "./types";
export type LineageRelation = "derived_from" | "attributed_to" | "supersedes" | "posted_as";
export type LineageEdge = Readonly<{
  from: string; to: string; relation: LineageRelation; reason: string;
}>;
export type LineageGraph = Readonly<{
  nodes: Readonly<Record<string, SourceReference>>; edges: readonly LineageEdge[];
}>;
export const emptyLineage = (): LineageGraph => ({ nodes: {}, edges: [] });
export const addLineageNode = (graph: LineageGraph, node: SourceReference): LineageGraph => {
  const prior = graph.nodes[node.id];
  if (prior && JSON.stringify(prior) !== JSON.stringify(node))
    throw new Error("Conflicting lineage node " + node.id);
  if (prior) return graph;
  return { ...graph, nodes: { ...graph.nodes, [node.id]: node } };
};
export const addLineageEdge = (graph: LineageGraph, edge: LineageEdge): LineageGraph => {
  if (!graph.nodes[edge.from] || !graph.nodes[edge.to])
    throw new Error("Both lineage edge endpoints must exist");
  if (graph.edges.some((item) =>
    item.from === edge.from && item.to === edge.to && item.relation === edge.relation)) return graph;
  return { ...graph, edges: [...graph.edges, edge] };
};
export const ancestorsOf = (
  graph: LineageGraph, nodeId: string,
): readonly SourceReference[] => {
  const seen = new Set<string>();
  const visit = (id: string): void => {
    for (const edge of graph.edges.filter((item) => item.to === id)) {
      if (!seen.has(edge.from)) { seen.add(edge.from); visit(edge.from); }
    }
  };
  visit(nodeId);
  return [...seen].map((id) => graph.nodes[id]);
};
