#!/bin/bash
# how many more jobs fit: leave about three of the ten cores free (Ian, 27 December 2026), never more than 6, never fewer than 1
idle=$(top -l 2 -n 0 -s 1 | grep "CPU usage" | tail -1 | sed -E 's/.* ([0-9.]+)% idle.*/\1/'); n=$(python3 -c "print(max(1,min(6,int($idle/10)-3)))"); free=$(memory_pressure 2>/dev/null | grep "free percentage" | grep -oE '[0-9]+'); [ "${free:-100}" -lt 20 ] && n=1; echo $n; echo "idle $idle% memory free ${free}%" >&2
