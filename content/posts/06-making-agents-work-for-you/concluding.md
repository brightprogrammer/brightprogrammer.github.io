---
author: "Siddharth Mishra"
title: "Making Agents Work For You : In Conclusion"
series: "Making Agents Work For You"
seriesPart: 6
date: "2026-12-06"
lastmod: "2026-12-07"
description: "Introductory Series In Making Agentic Workflows"
tags:
  [
    "harness",
    "agent",
    "llm",
    "workflow",
  ]
categories: ["agent", "harness",]
---

Been a long journey to finish this whole series. It was a huge undertaking for me because I rarely
manage to finish a series, but this time I guess the force was strong.

- [First post](/posts/01-making-agents-work-for-you/baby-steps) : Introduction to basic concepts that will be required for this series
- [Second post](/posts/02-making-agents-work-for-you/baby-harness) : Writing a basic harness and watching the agent work, studying the behavior
- [Third post](/posts/03-making-agents-work-for-you/tool-calling) : Get some tools in. Introducing problems and a goal to the agent and
    watching it use the tools to achieve the goal
- [Fourth post](/posts/04-making-agents-work-for-you/interacting-with-remote-inference) : Interacting with a remote inference
- [Fifth post](/posts/05-making-agents-work-for-you/first-complete-goal-based-agent) : Writing tools for a specific task/workflow and watching agent work on it in the loop

I didn't plan a series conclusion when I started, but I think it's only fair with me to write
a conclusion.

This whole journey started with,

> __What if__ I can make use of my mac mini to host a local LLM server?  
  I've never really tried running local models, so I dont know how good they are!  
  What if they're good enough that I can avoid using a remotely hosted AI.  
  All my data stays private! All my code stays private! Plus it will be fun!  

# The Old Ways (Not So Old TBH)

I first started with searching which model is best for my use case. [HuggingFace](https://huggingface.co/models)
was the market where I first went and started searching. Lots of models of different sizes.
While searching and reading lots of model's pages, I stumbled upon a very simple python script,
that looked like it's _running the ai model_, and since then a new dimension of thinking
unlocked for me. TBH, I never really though about how harnesses work at all, and this was
the first time I saw the very core of how _harnesses could be working_ (still not knowing).

I took the script, and ran it. That's why it's the old way imo, two or three years back, I used
to first search for example code when using a new tech, that would allow me a buildable base
to begin with. That's what was happening here. I took the script, ran it, and the model responded.
Monkey got excitement juice! Monkey need more juice!

I started changing things in the code, broke it a few times and it was unbearably slow as well.
Had it not been the excitement, I don't think I  would've keep going.

# आन्वीक्षिकी (ānvīkṣikī)

By this point I realized that LLM is the agent. I'm saying I realized it, in the sense that sometimes
we know things, but it's just that it never came in front of the third eye! It was just never the
object of my study. Like in a room that has lots of stuff, but the things you have noticed
are only the things that you've used at least once. I knew it (it was in my headspace), I just never
used the concept ever!

The Nyāya school calls its own method
__आन्वीक्षिकी__ (_ānvīkṣikī_), which comes apart as _anu_ ("again") + _īkṣ_ ("to see"). The discipline
of looking again. Vātsyāyana defines it like this :

> प्रत्यक्षागमाभ्यामाक्षिप्तस्यान्वीक्षा तया वर्तत इत्यान्वीक्षिकी ।
>
> — Vātsyāyana, [_Nyāyabhāṣya_](https://archive.org/details/in.ernet.dli.2015.142005) on [_Nyāyasūtra_](https://en.wikipedia.org/wiki/Nyaya_Sutras) 1.1.1

Radhakrishnan glosses that line in his own footnote on it :

> It is called _anvīkṣā_ or investigation, since it consists in the reviewing (_anu-īkṣaṇa_) of a thing
> previously apprehended (_īkṣita_) by perception and verbal testimony. [...] Logic is the science of second
> intentions, as Aristotle would say. It is essentially the reflection of knowledge on itself.
>
> — S. Radhakrishnan, [_Indian Philosophy_, Vol. II](https://archive.org/details/in.ernet.dli.2015.531147)

The object isn't new. It has already arrived, through
_pratyakṣa_ (what your senses handed you) and through _āgama_ (what you read, what you were told). That part
was free, and it already happened. _Anvīkṣā_ is the second look, at the thing that was sitting there the
whole time.

I started playing more with the script, changing the strings (the prompts to the LLM),
asking it questions like what's the current time, which city I'm in, etc...
Asking random questions and watching it give output in real time was like a heavenly experience.
All of the answers it gave was wrong.

By this point, the object of my study is right in front of my third eye, and I can clearly see it!
So! Ideas started exploding in my head. This has happened multiple times with me. Like

- when I first drew my triagle in [OpenGL](https://learnopengl.com/) about eight years back.
  I realized thats how most of the UI that I'm seeing must be working. It must be getting
  rendered using this triangle
- when I first translated and roated a cube, I started having ideas of how to write a game!
- when I first wrote the kernel main and my kernel ran, I started realizing how different
  parts of an operating system must be working!
- when I wrote my very first language parser (was another amazing experience), I started realizing
  how compilers must translating the language to code.

All of this was always sensed/perceived by me, just was never my object of study. Once they were
their results and consquences started getting obvious and this always pushed me further to explore more.

This must've happened multiple times with you as well.

> _pratyakṣāgamābhyām ākṣiptasya anvīkṣā tayā vartata ity ānvīkṣikī_

Split at the joints, because the sandhi hides most of the words :

| | |
| --- | --- |
| _pratyakṣa-āgamābhyām_ | by perception and by received text (instrumental dual, "by those two") |
| _ākṣiptasya_ | of what those two have already brought up |
| _anvīkṣā_ | the looking-again, the investigation |
| _tayā vartate_ | one proceeds by means of that |
| _iti ānvīkṣikī_ | hence, _ānvīkṣikī_ |

# Texts Turns Tools

All this This made me realize that LLMs are capable of writing text. We can call the same prompt $\rightarrow$ generate
step in a loop to make them reply and reason about previous text. This text reading/writing capabilities
enable them to reason about the text they write because human language has some vague sense of logic
embedded in it. Vague relative only to Mathematics.

This is also why I think LLM based AI agents make a lot of mistakes, because generally used human
language does not require you to define all the terms in the context before you begin talking/writing.
Mathematics does require you, or at the very least there is a very concrete set of definitions
and meanings already attached to the terms you'll be using so you dont have to define it. For the
terms that are not defined, it's very well understood. Like define the meaning of _1_! You don't have
to because whenever you say _1_ everyone is supposed to understand the same thing. This same property
doesn't hold with daily used human language.

# Read Reason Reply

The reasoning capabilities after witnessed made me look for ways to make the agent use tool calls.
How well can the LLM reason about a question, to find a solution given some tools at disposal.
I found some scripts again on HuggingFace that allowed me to make some edits, and after a few hours
of head banging I had tool calls working.

{{< img src="/media/banger-benjammins.gif" alt="A masked drummer head banging" >}}

Gave the agent a time tool and a web search tool, and ask the agent to find current time and whats weather in
my city, and it actually reasoned through it. Satisfaction is the word for that whole episode!

# And The Rest Is History

After that it was only a matter of time when I started seeing the potential of stuff I could make the agent
do, and so began the journey of trying out different models of different sizes, realizing I'm too poor
to run a really good LLM model, but then working it out soon after, that given good instructions and a model
good enough at reasoning, I can get most of the tasks done without needing a really good model.

I grinded for about two months writing harness, playing around, making it hunt for bugs in different ways,
settled for making it write programs that fuzzers fuzz because I realized that anything that I can do automatically,
I should do automatically. I just wanted my harness to be pointed at a project and boom! it should just start
spitting out bugs for me. TLDR; it was not very easy task to do! Every realization took me days or weeks before
it occured to me.

During this time, everything was messed up, my sleep, my food, my health, everything! But I came out learning
some good stuff and perceptions changed. Then, when I realized I had enough experience, I decided I'll
write about all this, and also write a fresh new harness with all the new learnings.

I started writing this post series, came near the finishing line but again got invested in the whole
cycle of improving the harness. I did find some bugs and did report it as well. Not just in [Rizin](https://github.com/rizinorg/rizin),
but in [The Linux Kernel](https://kernel.org) as well. Linux kernel is already fuzzed pretty well, so it's hard
to find sever vulnerabilities with my way of fuzzing. I built the whole thing for userspace libraries
and binaries. Kernel was just something I played with to see the potential, and I was surprised TBH.

It was exactly what I desired. Point and shoot! You just write a sidecar file, describing what the project
you wanna fuzz looks like, and then you start buzzing for it. Agent keeps working day and night,
picking up job after job. Point and shoot in the sense that I don't have to investigate what the project is,
what it's API is, how to write harness. I already give scaffolding enough for the agent to work it out
on it's own and start giving me results. One of the most visible gaps in my workflow was that I couldn't
stop the agent from misusing the API properly and that gave a lot of false positives. There are ways
to reduce it but I also have to be honest and say that I didn't really pay much attention to it.

Interestingly, I learned a few more things that I didn't learn the last time. Things like proper context
management, writing good tools, goal management, etc...

# Concluding

- Was it fun? Absolutely! every bit of it!
- Was it painful? Only because I lost track of my health! I should've decided consistency instead of overdoing in a short period of time.
- Was it worth it? Every single time!
- Will I do it again? No! I'll prefer discipline over anything like that phase. I dropped contact with friends I used to go out with just to spend more time on my harness. It's not healthy at all! Sitting in the evening, thinking I should go out for a walk, and wathing the sun set further and further, and then you just don't want to go out anymore because it's not daylight anymore is just not something I  wanna go through again!

# UPDATE [7 December 2026] : Found Bugs

The bugs my harness found in [Rizin](https://github.com/rizinorg/rizin) are finally public! Rizin published a GitHub
security advisory, [GHSA-r9jp-rf5f-pj8m](https://github.com/rizinorg/rizin/security/advisories/GHSA-r9jp-rf5f-pj8m),
covering 11 out-of-bounds read and write fixes, and GitHub rates it High, 7.8/10. All of it came out of the
workflow from this series : agent writes probes, fuzzers buzz them, and then the crashes get triaged. I've written a bit
more about it in the [fifth post](/posts/05-making-agents-work-for-you/first-complete-goal-based-agent/#update-7-december-2026--found-bugs).

# AI Disclosure

I only remembered reading the concept of object of study brought in front of the eye of our mind.
I didn't clearly remember the shloka, so I used LLM to help me with it. I read it in
[Indian Philosophy, Vol. II by S. Radhakrishnan](https://archive.org/details/in.ernet.dli.2015.531147)

I also relied on LLM for finding links to the things I've marked for proper referencing. Like
a second author of a research paper handling all the references.
