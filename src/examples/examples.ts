import type { Edge, Node } from 'reactflow'
import type { GraphModelState } from '../store/useBfsStore'

function makeNode(id: string, x: number, y: number): Node<{ label: string }> {
  return {
    id,
    position: { x, y },
    data: { label: id },
    draggable: true,
  }
}

function makeEdge(id: string, source: string, target: string, weight?: number): Edge<{ weight?: number }> {
  return {
    id,
    source,
    target,
    data: { weight },
    type: 'smoothstep',
  }
}

export function buildExampleGraphA(): GraphModelState {
  const nodes: Node<{ label: string }>[] = [
    makeNode('A', -250, 40),
    makeNode('B', -80, 140),
    makeNode('C', -80, -60),
    makeNode('D', 110, 140),
    makeNode('E', 110, -60),
  ]

  const edges: Edge<{ weight?: number }>[] = [
    makeEdge('e1', 'A', 'B'),
    makeEdge('e2', 'A', 'C'),
    makeEdge('e3', 'B', 'D'),
    makeEdge('e4', 'C', 'D'),
    makeEdge('e5', 'C', 'E'),
    makeEdge('e6', 'D', 'E'),
  ]

  return { directed: false, nodes, edges }
}

export function buildExampleGraphB(): GraphModelState {
  const nodes: Node<{ label: string }>[] = [
    makeNode('A', -220, 60),
    makeNode('B', -40, 160),
    makeNode('C', -40, -40),
    makeNode('D', 170, 110),
  ]

  const edges: Edge<{ weight?: number }>[] = [
    makeEdge('eb1', 'A', 'B', 2),
    makeEdge('eb2', 'A', 'C', 1),
    makeEdge('eb3', 'B', 'D', 3),
    makeEdge('eb4', 'C', 'D', 4),
  ]

  return { directed: true, nodes, edges }
}

export function buildExampleGraphC(): GraphModelState {
  const nodes: Node<{ label: string }>[] = [
    makeNode('A', -220, 130),
    makeNode('B', -70, -10),
    makeNode('C', -70, 250),
    makeNode('D', 80, -10),
    makeNode('E', 80, 250),
    makeNode('F', 230, 130),
  ]

  const edges: Edge<{ weight?: number }>[] = [
    makeEdge('ec1', 'A', 'B'),
    makeEdge('ec2', 'A', 'C'),
    makeEdge('ec3', 'B', 'D'),
    makeEdge('ec4', 'C', 'E'),
    makeEdge('ec5', 'D', 'F'),
    makeEdge('ec6', 'E', 'F'),
    makeEdge('ec7', 'B', 'E'),
  ]

  return { directed: false, nodes, edges }
}

