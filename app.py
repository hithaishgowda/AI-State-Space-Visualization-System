from flask import Flask, render_template, jsonify, request

from collections import deque

from itertools import count

import heapq
import time

app = Flask(__name__)

# ======================================
# GOAL STATE
# ======================================

goal_state = [

    [1,2,3],
    [4,5,6],
    [7,8,0]
]

# ======================================
# WATER JUG BFS
# ======================================

def water_jug_bfs(cap1,cap2,goal):

    start_time = time.time()

    visited = set()

    queue = deque([((0,0), [])])

    expanded = 0

    explored = []

    while queue:

        (x,y), path = queue.popleft()

        if (x,y) in visited:
            continue

        expanded += 1

        visited.add((x,y))

        explored.append((x,y))

        path = path + [(x,y)]

        if x == goal or y == goal:

            return {

                "path": path,

                "expanded": expanded,

                "explored": explored,

                "time":
                round(time.time()-start_time,4),

                "cost": len(path)
            }

        next_states = [

            (cap1,y),

            (x,cap2),

            (0,y),

            (x,0),

            (
                x-min(x,cap2-y),
                y+min(x,cap2-y)
            ),

            (
                x+min(y,cap1-x),
                y-min(y,cap1-x)
            )
        ]

        for state in next_states:

            queue.append((state,path))


# ======================================
# WATER JUG DFS
# ======================================

def water_jug_dfs(cap1,cap2,goal):

    start_time = time.time()

    stack = [((0,0), [])]

    visited = set()

    expanded = 0

    explored = []

    while stack:

        (x,y), path = stack.pop()

        if (x,y) in visited:
            continue

        expanded += 1

        visited.add((x,y))

        explored.append((x,y))

        path = path + [(x,y)]

        if x == goal or y == goal:

            return {

                "path": path,

                "expanded": expanded,

                "explored": explored,

                "time":
                round(time.time()-start_time,4),

                "cost": len(path)
            }

        next_states = [

            (cap1,y),

            (x,cap2),

            (0,y),

            (x,0),

            (
                x-min(x,cap2-y),
                y+min(x,cap2-y)
            ),

            (
                x+min(y,cap1-x),
                y-min(y,4-cap1)
            )
        ]

        for state in next_states:

            stack.append((state,path))


# ======================================
# HEURISTIC
# ======================================

def heuristic(state):

    distance = 0

    for i in range(3):

        for j in range(3):

            value = state[i][j]

            if value != 0:

                target_x = (value-1)//3
                target_y = (value-1)%3

                distance += abs(i-target_x)

                distance += abs(j-target_y)

    return distance


# ======================================
# SERIALIZE
# ======================================

def serialize(state):

    return str(state)


# ======================================
# GET NEIGHBORS
# ======================================

def get_neighbors(state):

    neighbors = []

    for i in range(3):

        for j in range(3):

            if state[i][j] == 0:

                x,y = i,j

    moves = [

        (1,0),
        (-1,0),
        (0,1),
        (0,-1)
    ]

    for dx,dy in moves:

        nx,ny = x+dx, y+dy

        if 0 <= nx < 3 and 0 <= ny < 3:

            new_state = [row[:] for row in state]

            new_state[x][y], new_state[nx][ny] = \
            new_state[nx][ny], new_state[x][y]

            neighbors.append(new_state)

    return neighbors


# ======================================
# SOLVABILITY CHECK
# ======================================

def is_solvable(state):

    arr = []

    for row in state:

        for val in row:

            if val != 0:

                arr.append(val)

    inversions = 0

    for i in range(len(arr)):

        for j in range(i+1,len(arr)):

            if arr[i] > arr[j]:

                inversions += 1

    return inversions % 2 == 0


# ======================================
# A* SEARCH
# ======================================

def solve_puzzle(start):

    if not is_solvable(start):

        return {

            "error":
            "This puzzle configuration is unsolvable"
        }

    start_time = time.time()

    pq = []

    counter = count()

    visited = set()

    expanded = 0

    heapq.heappush(

        pq,

        (
            heuristic(start),
            0,
            next(counter),
            start,
            []
        )
    )

    while pq:

        f,g,_,state,path = heapq.heappop(pq)

        key = serialize(state)

        if key in visited:
            continue

        expanded += 1

        visited.add(key)

        path = path + [state]

        if state == goal_state:

            return {

                "path": path,

                "expanded": expanded,

                "time":
                round(time.time()-start_time,4),

                "cost": len(path)
            }

        for neighbor in get_neighbors(state):

            if serialize(neighbor) not in visited:

                new_g = g + 1

                new_f = new_g + heuristic(neighbor)

                heapq.heappush(

                    pq,

                    (
                        new_f,
                        new_g,
                        next(counter),
                        neighbor,
                        path
                    )
                )

    return {

        "error":"No solution found"
    }


# ======================================
# HOME
# ======================================

@app.route("/")

def home():

    return render_template("index.html")


# ======================================
# BFS ROUTE
# ======================================

@app.route("/bfs")

def bfs():

    cap1 = int(request.args.get("jug1"))

    cap2 = int(request.args.get("jug2"))

    goal = int(request.args.get("goal"))

    return jsonify(

        water_jug_bfs(
            cap1,
            cap2,
            goal
        )
    )


# ======================================
# DFS ROUTE
# ======================================

@app.route("/dfs")

def dfs():

    cap1 = int(request.args.get("jug1"))

    cap2 = int(request.args.get("jug2"))

    goal = int(request.args.get("goal"))

    return jsonify(

        water_jug_dfs(
            cap1,
            cap2,
            goal
        )
    )


# ======================================
# PUZZLE ROUTE
# ======================================

@app.route("/puzzle")

def puzzle():

    values = []

    for i in range(9):

        values.append(

            int(
                request.args.get(f"p{i}")
            )
        )

    start = [

        values[0:3],
        values[3:6],
        values[6:9]
    ]

    return jsonify(

        solve_puzzle(start)
    )


# ======================================
# RUN
# ======================================

if __name__ == "__main__":

    app.run(debug=True)