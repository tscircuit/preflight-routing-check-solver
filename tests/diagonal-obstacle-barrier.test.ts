import { expect, test } from "bun:test"
import { PreflightRoutingSolver } from "../lib"

test("detects fixed_obstacle_disconnect when overlapping obstacles seal a diagonal barrier", () => {
  const solver = new PreflightRoutingSolver({
    layerCount: 1,
    minTraceWidth: 0.15,
    bounds: { minX: 0, maxX: 2, minY: 0, maxY: 2 },
    obstacles: [
      {
        type: "rect",
        center: { x: 0.55, y: 0.55 },
        width: 1.1,
        height: 1.1,
        layers: ["top"],
        connectedTo: ["GND"],
        obstacleId: "obsA",
      },
      {
        type: "rect",
        center: { x: 1.45, y: 1.45 },
        width: 1.1,
        height: 1.1,
        layers: ["top"],
        connectedTo: ["GND"],
        obstacleId: "obsB",
      },
    ],
    connections: [
      {
        name: "SIG",
        pointsToConnect: [
          { x: 0.2, y: 1.8, layer: "top", pcb_port_id: "p1" },
          { x: 1.8, y: 0.2, layer: "top", pcb_port_id: "p2" },
        ],
      },
    ],
  })

  solver.solve()
  const output = solver.getOutput()
  expect(output.diagnostics).toHaveLength(1)
  expect(output.diagnostics[0]?.code).toBe("fixed_obstacle_disconnect")
  expect(output.diagnostics[0]?.obstacleIds).toEqual(["obsA", "obsB"])
})
