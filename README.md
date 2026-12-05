# civ1-city-improvement

Contains the `Rule`s for dealing with `CityImprovement`s. This includes availability (controlled via discovered
`Advance`s), `Cost` (including build cost and maintenance cost) and the effects as they are in Civ 1.

## Pollution

As v474.05, only the human's cities roll for pollution (`civ1-city-improvement:city/process-yield/pollution`, through
`lib/pollute`). v474.05's one human is, here, every player whose seat is not played by the computer (`civ1-difficulty`'s
`isHuman`: a player with a client, none of them an `AIClient`). In a game with no such seat (all computer players, or a
game only watched), no city pollutes. `civ1-enhanced` rolls for every city, superseding this rule while its set is on
(civ-clone/web-renderer#954).
## Nuclear meltdown

As v474.05, after the pollution roll and only for the human's cities (`civ1-city-improvement:city/process-yield/meltdown`,
through `lib/meltdown`): a city in civil disorder with a Nuclear Plant, whose player doesn't know Fusion Power, melts down
1 time in 3. Each city on its square and the 8 around it loses half its size, rounded down. Each land square there
without a city or pollution is polluted 2 times in 3, and the plant is lost; no unit is harmed
(civ-clone/web-renderer#1280).

It runs after every `Low` `ProcessYield` rule (`MELTDOWN_PRIORITY`): after the pollution roll, and after
civ1-city-happiness settles a captured city's disorder, so only its citizens' disorder counts, as v474.05.
