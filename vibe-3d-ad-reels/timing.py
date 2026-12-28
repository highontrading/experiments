"""Voiceover time -> reel time (sentences are spread by the gaps in reels.json)."""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); R = json.load(open(f"{D}/reels.json"))
def words(n): return json.load(open(f"{D}/vo/{n}.json"))
def at(n, v): r = R[str(n)]; return v + r["lead"] + sum(g for q, g in r["gaps"] if v >= q)
def w(n, text, k=0):
    """reel time of the k-th occurrence of a word"""
    c = [x for x in words(n) if re.sub(r"\W", "", x[0]).lower() == text.lower()]; return round(at(n, c[k][1]), 3)
def total(n): return round(at(n, words(n)[-1][2]) + R[str(n)]["tail"], 2)
