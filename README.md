# The Flickering Candle

A short, single-player narrative strategy game about rebuilding trust after you were the ones who let everyone down.

The Concord once held two hundred worlds together. Then the fast lanes failed, the ships stopped coming, and every world learned what it was like to be alone. Forty years later the old capital, Hearth, has one ship that can cross the dark again. You command it.

You cannot order anyone back. You cannot be everywhere. And they will hold you to every word you say.

**Play it:** <https://davidebest.github.io/flickeringcandle/>
(or clone the repo and open `index.html`; there is nothing to install)

A run takes about fifteen minutes.

## Where this came from

This started as a ramble typed to Claude over the Christmas break. Here it is as written, because it is still the best statement of what the game is trying to be:

> Okay this is an idea I've been kicking around in my head for a while now and I'd like to see if we can't make it real. I got a little bit of time off between Christmas and New Year so I figured maybe I should see if I can't build this as a game.
>
> I'm not even sure of the format of the game, whether this should be pen and paper, a tabletop-type thing, a mobile game, or even just a desktop thing. It could go through a couple of iterations.
>
> Conceptually I'd like to see something. I'm a longtime Star Trek fan. One of the biggest missteps, I think, in the new Trek series is that I like the exploration, discovery, and the hopeful vibe that you got from Star Trek.
>
> I think a big misstep was at the end of season 2 of Discovery: they flashed forward or they time traveled, time jumping 600 years into the future. The way they set it up, it sounded like they were able to fast travel and warp had basically fallen apart so they couldn't warp travel. The Federation had fallen apart. There was Earth as the flickering candle of the Federation but all the other planets that were part of the Federation had to fend for themselves. They fell away from.
>
> I love the idea of the diplomacy, the problem-solving, and the troubleshooting of trying to rebuild when you've been at a point where you were the leaders. You were the city on the hill and you fell apart. You lost the moral high ground but you also just lost the ability to be everywhere you needed to be. The idea of trying to rebuild that, I think, is fascinating.
>
> I think it's something and the idea that that would be something that they would explore as a part of a Star Trek series, I think, would have been relevant today. It would also be a chance to get away from a lot of the Star Trek tropes and falling under the same storylines and the same bad guys. Give them a chance to explore a new universe, something that was related to where they were but not completely dependent on the politics and everything that had already existed.
>
> That's sort of a ramble. I could see this being one of the forex-type strategy games here. There could also be something that's more almost episodic, an episode-of-the-week sort of thing, with just these different missions, different types of games, and different almost mini games. I don't know but I'd like to sort of explore this space.

And the clarification that followed:

> To be clear I'm not looking to make a Star Trek game, but something that's sort of helpful. I'm not looking for a licensed game or something, just something that's in a sci-fi universe that explores that space.

So this is not a Star Trek game. It is an original setting built to explore the same question: what does it take to rebuild something good after it failed the people who depended on it?

## What it is trying to capture

Each idea from that ramble became a rule.

| The idea | How the game does it |
| --- | --- |
| Hopeful, about diplomacy and problem-solving | There is no combat. Every problem is solved by listening, giving, telling the truth, or showing up. |
| "You lost the moral high ground" | No choice lets you order or buy a world back. Pitching membership usually backfires. Each world has a specific grievance about being abandoned. |
| "You lost the ability to be everywhere" | One ship, one destination per season. Trust fades on worlds you neglect. Distress calls come from places you are not. |
| Rebuilding, not restoring | Hearth's council wants the old Concord back and controls your supplies. Much of what the worlds actually want costs you the council's patience. One world will only ever be a neighbour, never a member. |
| Episode of the week | Each visit is a two-scene story with a dilemma and a complication. |
| A wider strategy game | A star map, scarce supplies, rivalries between worlds, and a commission the council reviews every five seasons. |

## How it plays

You have a commission of 15 seasons to light beacons on six worlds. A world lights its beacon when its trust in you reaches 4 out of 5, and it can go dark again.

- **Episodes.** Every world has two stories. What you choose changes trust, costs supplies or time, and sometimes changes things elsewhere.
- **Crew.** Four officers give conflicting advice and can lead certain choices. An officer who leads needs two seasons before leading again, and some choices leave one behind for a while.
- **Threads.** Things you do on one world become known on others and open new options there. Publish a hard truth on the archive world and you can carry it to the people it was about.
- **Rivalries.** Some worlds have old quarrels with each other. Get too close to one and its rival holds back, until you find the choice that reconciles them.
- **Hearth's mandate.** The council's patience. It sets how much they load into your hold. Choices show what they will cost you at home before you make them. Spend the last of it and you are recalled.
- **Promises.** You can pledge supplies you do not have. It costs nothing today. Break one and every world hears about it.
- **Distress calls.** Named emergencies with a deadline. As your network grows, lit neighbours answer the calls you cannot reach.

At the end the council votes on whether to build a second ship. There is more than one way for that to go.

## Status

This is an early prototype, built in conversation with Claude over a few sessions and tuned from playthrough logs. Expect rough edges:

- Reloading the page restarts the game. Nothing is saved.
- Each world has only two episodes, so a second run repeats scenes (though different threads open different options).
- The layout has not been tested on phones.
- Balance is a moving target.

## Feedback

Feedback is very welcome, especially from people who play a lot of games.

The end screen has a **Copy run log** button. It copies a plain-text record of every move you made and what came of it. Pasting that into an issue is the single most useful thing you can send. Beyond that:

- Where did you feel stuck?
- Was there a choice you agonised over?
- Did you understand why a world would not trust you?
- Did it feel like the theme, or just like numbers?

## Where it might go

The design is deliberately card-shaped, with a tabletop version in mind: scenes are two-sided cards, crew are a hand you commit and recover, threads are tokens carried between locations, promises are face-up IOUs with a due date. Something like a less crunchy Twilight Imperium, or a narrative deck builder where your crew grows as worlds join.

Nearer term: more episodes per world, crew with their own arcs, and a larger map.

## Under the hood

Two files, no build step, no dependencies.

- `index.html` holds the page and its styles.
- `game.js` holds everything else. The constants at the top are the balance levers, and the episodes are plain data in the `EPISODES` table, so adding a scene means adding an entry.
