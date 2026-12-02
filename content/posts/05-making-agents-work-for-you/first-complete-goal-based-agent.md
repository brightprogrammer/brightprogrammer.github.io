---
author: "Siddharth Mishra"
title: "Making Agents Work For You : First Goal Based Agent"
date: "2026-12-02"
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

{{< notice type="warning" >}}
This post is only partially complete, and I don't intend to complete it further.

While writing this post, I was also writing the harness from scratch, and I kept updating the post as I built the
harness, to some extent. Once the harness started giving good results, I focused more on it, and slowly the post
drifted away from it. It still represents the base of the idea I started with.

I have no intention of keeping it up to date. I can only hope it helps.

As for the harness finding bugs, my conclusion for this pipeline is that this workflow is only useful for libraries
that don't have any fuzzing setup at all. A well written human (or centaur, human + AI) harness still beats this
agentic harness.
{{< /notice >}}

{{< notice type="disclaimer" >}}
I'm writing this post with good intent, and for educational purposes only. I do not intend to bring
any individual, organization, or any other type of entity not included in the list any harm. If you
use any information in this post for any malpractice, it is your own sole responsibility.

Software bugs are serious, and often lives depend on it. Follow resposible disclosure while reporting.
Do not be an asshole!
{{< /notice >}}

This is a major step in the series because up until now we've only been dealing with primitives of writing a harness.
Up until now, I have tried my best to introduce you to

- basic terminologies/jargons associated with llm based agentic harnesses. I
- how communication with an llm works and how we convert that llm into an agent
- how we can run the agent in a loop to answer it the thing we want
- how we can do a clear split on responsibilities of harnesses (clients) and inference (servers)

> TL;DR: I've started a series of posts where I write an agentic harness from scratch and take you
  through the journey. I'll tell you what challenges I faced and what things I tried in an attempt to solve
  those challenges.

In the series, we've covered
- [First post](/posts/01-making-agents-work-for-you/baby-steps) : Introduction to basic concepts that will be required for this series
- [Second post](/posts/02-making-agents-work-for-you/baby-harness) : Writing a basic harness and watching the agent work, studying the behavior
- [Third post](/posts/03-making-agents-work-for-you/tool-calling) : Get some tools in. Introducing problems and a goal to the agent and
    watching it use the tools to achieve the goal
- [Last post](/posts/04-making-agents-work-for-you/interacting-with-remote-inference) : Interacting with a remote inference. The original tentative idea was different.
- This post : Writing tools for a specific task/workflow and watching agent work on it in the loop

This is supposed to be the very last post of this series, but I doubt the thrill will be over here. I'm expecting
by the end of this post, I will have given you almost everything I learnt about writing harnesses and agentic workflows
without any third party dependency... After this, if the post series continues, it will be mostly uncharted territory
for me, and we both will be in experimentation mode.

I'm so glad that I'm able to reach the end of series because in the past, it has been very hard for me to follow a post series
to the end. Something kept me going and I hope I have this level of enthisiasm always about writing and teaching.

# Agents Eat PEAS!

So, co-incidentally, I've just brushed up some theory for AI. At the time of writing this, there's also another post in the
brewings. It'll be my _Lecture Notes on Artifical Intelligence_. I'm taking a class on Artificial Intelligence this fall semester,
and at it's showing it's use here.

To design an agent we need it's PEAS :

- ___P___ erformance metric : Something to measure how good the agent is doing
- ___E___ nvironment : A set of state variables, a transition function that defines viable actions
- ___A___ ctuators : Actuators define what actions an agent can take and how it will take the action
- ___S___ ensors : Sensors are what agent can perceive about the environment.

You know what yo mamma says! Always eat them greens. It's good for your health. Same thing here.

An agent needs it's PEAS, and it also needs a decision making model. Here we already have one! The LLM.
We are making the LLM think and take actions. It's actuators are the tool calls it will make (we've already covered this).

This post will be mostly about writing an environment, and sensors. I will use the word
_oracles_ over sensors throughout this article and series. Performance metrics will be for us and not
for the agent to view so we won't really consider that in the agent design.

# Problem Definition

First get these facts :

- Fuzzers are dumb but effective way to find bugs.
- Fuzzers need a program to fuzz.
- A library is not a program.

Therefore, Fuzzers can't fuzz libraries directly.

Libraries still do get fuzzed however. There are user written programs (nowadays LLM written ones as well),
that use these libraries and then fuzzer can fuzz these programs. How can we generate these programs agentically
with the objective of maximizing coverage and the goal of complete coverage?

Well, I've seen gemma4 write quite good code, what if we give it the PEAS and ask it to write these programs
using the libraries we wanna target and see if we can find some bugs in hiding?

{{< notice type="tip" >}}
If you're not familiar with the basic jargons of fuzzing, I recommend reading [this post by Trail of Bits](https://appsec.guide/docs/fuzzing/?ref=blog.exploits.club)
as a good starting point. There's also the [fuzzingbook](https://www.fuzzingbook.org/) if you're feeling a bit hungry today.

Talking about fuzzing is out-of-scope for this article, and maybe I can go in depth about it in a separate series of articles.
{{< /notice >}}

# Workflow

So, here's my idea

- Take a library
- Get list of functions that are callable by any program that links to it (functions installed in headers, published functions)
- We ask the agent to write a program using the function, along with the inputs for it
- We run the program on those inputs, get coverage
- Then we do some magic and ask the agent to improve the results

I do not expect a single program to cover all of the library at once, so I intend to ask the agent to write multiple programs.
Each program is run exactly once on the inputs the agent wrote for it, and the overall coverage of the library is just the union
of coverage over all programs.

Many things can go wrong here, because there are many moving parts. First order of business is figuring out the interaction
and a high level workflow.

{{< notice type="info" >}}
Because programs getting fuzzed are also called harnesses and we are also writing an AI harness here, in order to prevent collision
of names, and prevent confusion, I will refer to the programs written by agents as probes.

So, an agent will write a probe that uses the library, along with inputs for it. A probe is a pair : `probe.c` and an `inputs/`
folder with files the probe reads. The harness will run the probe on its inputs, collect coverage, and decide how to drive the
agent so we get more coverage.
{{< /notice >}}

> I refer to this whole process of agentic fuzzing as __buzzing__. No reason! Just is shorter than _agentic fuzzing_.
  Here the agent itself plays the role of the fuzzer, by writing the inputs.

There have been research in this direction, papers trying to achieve more coverage using agents. One that I recently read
is called [ConcoLLMic](https://concollmic.github.io/static/SP26-ConcoLLMic.pdf) which is basically an agentic version
of [concolic fuzzing](https://www.fuzzingbook.org/html/ConcolicFuzzer.html)

# Buzzing Target

I've decided to pick [RizinOrg's](https://github.com/rizinorg) [Rizin](https://github.com/rizinorg/rizin) for buzzing.
It's a big and complex project with many moving parts. It's also present as `librz` and programs can link with it and
use some amazing rizin features.

> Rizin is a reverse engineering framework, born as a fork of the radare2, with a focus on usability, features and cleanliness.  
> Rizin is portable and it can be used to analyze binaries, disassemble code, debug programs, as a forensic tool, as a scriptable
  command-line hexadecimal editor able to open disk files, and much more!

I'm picking it up because I already have some familiarity with this target.

# Environment Setup

The very first thing we want to make sure is we run all the probes, and any command inside a sandboxed or containerized
environment.

{{< notice type="info" >}}
When I was trying Qwen 3.8, I didn't realize the containizer I launched for the agent was root by default. It was buzzing
a target that wouldn't run if it's running inside root. The agent figured out on it's own that it must create a less
privileged user and then fork the program and run the program with that new user. It did all this in the probe itself.

At that point I realized I need to take the containerization more seriously!
{{< /notice >}}

I am not spending too much thought into whether I should sandbox this properly or not because that's not the scope of this
article. That's for you to explore and figure out.

## Sidecar

The harness has to know how to work with a target : how to get it and how to build it.
That is different for every target, so I keep it out of the harness. Each target gets a sidecar file that describes its
buzzing environment. It's TOML, because python can read it with `tomllib` from the standard library.

To keep it simple, the harness and the sidecar just agree on a fixed layout inside the container :

```
/home/assistant/           home of the user the agent runs as, not root this time
    target/                $TARGET_DIR
        src/               target source, fetched from the sidecar's fetch_url
        build/             build files, written by the sidecar's build command
    install/               $INSTALL_DIR, the target gets installed here
```

The harness turns the sidecar into a docker image. The source is fetched, built and installed while the image is being
built, so every container starts with a target that's ready to use. Docker caches the image, so all of this only happens
again when the sidecar changes. The paths are exported as environment variables (`$TARGET_DIR`, `$INSTALL_DIR`), so
there's nothing to template. The sidecar is plain shell commands, and I can copy any of them and run it by hand when
something breaks.

Every header installed into `$INSTALL_DIR/include` is considered public, and every function declared in them is a
published function. Once probes come in, the target will be built twice, a coverage build and a trace build, and the
sidecar will grow with it.

This is the sidecar for rizin :

```toml
[desc]
name="rizin"
method="git" # git or wget only
fetch_url="https://github.com/rizinorg/rizin"

[build]
# build assumes that it's already in $TARGET_DIR/src when this command is being executed
# build command is supposed to write build files at $TARGET_DIR/build and install at $INSTALL_DIR
cmd="meson setup $TARGET_DIR/build --prefix=$INSTALL_DIR && meson compile -C $TARGET_DIR/build && meson install -C $TARGET_DIR/build"
```

`[desc]` says what the target is called and where to fetch it from, with `git` or `wget`. `[build]` runs once, inside
`src/`, while the image is being built. Steps are chained with `&&`, so the command stops at the first failure, and the
error that comes back is from the step that broke.

## First Run

With the sidecar in place, the harness builds the rizin image, starts a container from it, and gives the agent a single
tool : `list_files`, which lists files inside the source directory. I asked it to look at the top level of the source
tree and tell me what the project is. Here's the whole session, from the image build to the agent's answer. The build
is fast forwarded, everything after it plays at the pace it actually happened.

{{< asciinema src="/data/writing-harness/first-goal-based-agent-session.cast" >}}

If you'd rather read it line by line, [here's](/data/writing-harness/first-goal-based-agent-session.txt) the same
session as plain text.

{{< img src="/images/external/homelander-it-was-perfect.gif" alt="Homelander saying it was perfect" caption="It was perfect (source : [tenor](https://tenor.com/view/homelander-the-boys-perfect-it-was-perfect-gif-13138526129365655091))" >}}

# Execution Feedback

The agent can have many oracles, but this one is the most important. It's the one that tells the agent what actually
happened when its probe ran.

Just telling the agent _"increase coverage"_ won't work. Coverage is the objective, and reaching 100% coverage is the goal.
Neither is a task. The agent can't see what is blocking it, and a small llm will just keep guessing.
The harness has to do the heavy lifting.

The question I want this oracle to answer : _the probe called the published function, but the target branch never
executed. Where exactly did execution go the wrong way, and why?_

Say the target branch `d` sits inside `C`, and the path to it is `A -> B -> C -> d`, where `A` is the published function.
I want the agent to see only the calls along that path, and not everything they call in turn :

```mermaid
flowchart LR
    A["A (published)"] --> a1["a1"]
    A --> a2["a2"]
    A ==> B
    B --> b1["b1"]
    B --> b2["b2"]
    B ==> C
    C --> c1["c1"]
    C -.->|"reached? if not, why?"| d(("d"))
    classDef collapsed stroke-dasharray: 4 4
    class a1,a2,b1,b2,c1 collapsed
```

Dashed boxes are shown as a single line, never expanded. And if `d` wasn't reached : was it an early return? Was `d`
sitting inside another branch that went the other way?

ConcoLLMic instruments source code to log what parts of the code were reached. We can do the same thing, with a compiler pass.

## The Pieces

```mermaid
flowchart TB
    subgraph build ["once per library build"]
        src["library source"] --> pass["buzz-pass"]
        pass --> lib["instrumented library"]
        pass --> idx[("index")]
    end
    probe["probe.c + inputs/"] --> run["run probe"]
    lib --> run
    rt["libbuzzrt"] --> run
    run --> trace[("trace")]
    idx --> an["buzz-analyze"]
    trace --> an
    tgt["target branch"] --> an
    an --> rep["report"] --> agent["agent"]
    agent -->|"new probe / inputs"| probe
```

- __`buzz-pass`__ : an LLVM pass that instruments the library __and__ writes the index, on the same IR. Every event in the
  trace is a basic block ID that the index knows exactly. No guessing through line numbers.
- __`libbuzzrt`__ : a small C runtime the instrumented library calls into. It records the trace.
- __`buzz-analyze`__ : a python script that takes index, trace and target, and converts them to language.

### The Index

One JSON file per source file, merged into one for the whole library (calls across files are resolved by name). It has
everything about the code that doesn't depend on the input :

- functions, with entry and return basic blocks
- basic blocks, with source locations and successors (the CFG)
- branches, with comparison predicate and source location
- call sites, with direct callee, or the function type for indirect calls
- loops, and struct layouts from debug info (field names, offsets, sizes)

Probes are not instrumented, so the index doesn't change when the agent writes a new probe.

{{< notice type="info" >}}
Clang will load the pass with `-fpass-plugin=buzz-pass.so`, passed to the trace build through the sidecar.
It works at `-O0` the same way sanitizers do.

`-O0` because inlining and branch merging at higher optimization levels make the mapping from trace to source unreliable.
{{< /notice >}}

### The Trace

The pass inserts calls into `libbuzzrt` at :

- every basic block entry
- every call, so indirect calls record their actual target
- every return, with the return value (and after calls into libc and friends too)
- every conditional branch, with the values being compared
- every function entry, with argument values

Arguments are read through debug info, so they come out with their source names. Structs are copied one level deep and
decoded into named fields later. Memory is read with `process_vm_readv` on our own pid, so a garbage pointer from the
probe shows up as `<unreadable>` instead of crashing the tracer. The trace is flushed on every way a process can die, so
even a crashing run leaves one behind.

### The Report

`buzz-analyze` converts the index and the trace to language using fixed templates. No llm is involved in generating
feedback, so the feedback is always accurate. This is what I envision the final output to look like :

```
rz_bin_open_buf(bin=0x5020, buf=<RzBuffer size=512>, opt={.pluginname=NULL, .sz=512})
  └─ load_buffer(...)
       └─ rz_bin_elf_get_sections(bin={.ehdr.e_shnum=3, .ehdr.e_shoff=0x1c0, ...})
            ├─ init_shdr(bin) -> 1
            └─ STOPPED at elf.c:412: `bin->ehdr.e_shnum == 0` was false (e_shnum = 3)
```

The agent sees the values going into the API call it wrote, and how they flowed down to the failing condition. That's
what it needs to decide whether to change the probe or change the input.

## Marking The Way

The idea : before looking at any trace, mark all the code that _could still_ lead to the target. Then follow the trace.
The first time execution leaves the marked code, that's where it went wrong.

```c
int A(buf) {             // published function
  a1();
  if (!hdr_ok(buf))
    return -1;
  B(buf);
}
int B(buf) {
  if (buf->kind == ELF)
    C(buf);
  b1();
}
int C(buf) {
  if (buf->e_shnum == 0)
    parse_phdrs(buf);    // target
}
```

There are two kinds of marks. __`fn_reach`__ says _which functions are worth looking inside_ :

```mermaid
flowchart LR
    A ==> B ==> C ==> T(("target"))
    A --> a1["a1"]
    A --> hdr_ok["hdr_ok"]
    B --> b1["b1"]
    classDef marked stroke-width: 3px
    classDef unmarked stroke-dasharray: 4 4
    class A,B,C marked
    class a1,hdr_ok,b1 unmarked
```

__`reach`__ says _which blocks inside a marked function still have a way forward to the target_. Inside `A` :

```mermaid
flowchart LR
    e["a1()"] --> i{"!hdr_ok(buf)"}
    i -->|true| r["return -1"]
    i -->|false| b["B(buf)"]
    classDef marked stroke-width: 3px
    classDef unmarked stroke-dasharray: 4 4
    class e,i,b marked
    class r unmarked
```

`buzz-analyze` computes both from the index. A block is marked if it contains the target, calls a marked function, or
can reach such a block through the CFG. A function is marked if its entry block is. The two depend on each other, so it
repeats until nothing changes. Indirect calls may go to any address-taken function of matching type, plus any target
already seen in traces. That matters for rizin, where everything goes through plugin function pointers.

## Following The Trace

The marks are used in three places :

1. __Before running :__ only marked functions are traced in full. Everything else is recorded as just a call.
2. __At every call :__ marked callee, go inside. Otherwise, one line : _called `a1()`_.
3. __At every step :__ the first step from a marked block to an unmarked one is the divergence.

If the trace inside `A` is :

```mermaid
flowchart LR
    e["a1()"] -->|"step 1"| i{"!hdr_ok(buf)"}
    i -->|"step 2: left the marked code"| r["return -1"]
    i -.- b["B(buf)"]
    linkStyle 1 stroke: #e5484d, stroke-width: 3px
```

the report says _"`A` returned early because `hdr_ok()` returned 0"_. If instead it goes all the way into `C` and
skips the target there, the report says _"Reached `C` through `A -> B -> C`. `buf->e_shnum == 0` was false,
`e_shnum` was 3"_.

The divergence is classified straight from the index : early return, loop exit (with iteration count), branch going the
other way (with compared values), switch picking another case, indirect call going to the wrong function, or the
process dying first.

### Multiple Paths

Nothing here assumes a single path :

```mermaid
flowchart LR
    A ==> B ==> C ==> d(("d"))
    A ==> E ==> C
    A ==> C
```

The marks ask _"is there any way forward?"_, not _"is this the right path?"_. So `B`, `E` and `C` are all marked, and
taking any of them is not a mistake. Returning from a failed call isn't a divergence either, as long as the caller still
has another marked call ahead. Each failed call is recorded as an attempt :

```
Attempt 1: A -> B -> C   diverged in C at line 12 (e_shnum = 3, needs 0)
Attempt 2: A -> C        diverged in C at line 12 (e_shnum = 3, needs 0)
```

Both failing at the same condition with the same value tells the agent the path doesn't matter, the input does.

# Building It

The design above survived contact with reality, mostly. Here's what changed once I actually built it.

## What Changed From The Plan

- __The sidecar grew up.__ It's now a _job_ file. A job names the _environment_ it runs in (here `buzzer`, the
  environment that knows about probes), a `prepare` command that runs once while the image is built, and a
  `build_probe` template the environment fills in for every probe. The environment owns everything generic : the
  container, the tools, the oracle. The job only knows rizin.
- __The index is a database.__ One JSON file per source file still comes out of the pass, but they're merged into
  SQLite. For rizin that's 43,443 functions, 251,866 branches and 573,051 ways out of them. You don't load that into
  memory every time you want to answer _"who calls this?"_.
- __`buzz-analyze` is part of the harness.__ Marks, divergence and the report all live in the same python file as the
  agent loop. It's still templates, still no llm in the feedback.
- __The trace is a memory mapped file.__ Fixed size, 32 byte events : kind, successor, thread, id and two values.
  Whatever was written before a crash is already on disk, nothing needs flushing. Branches are recorded everywhere,
  that's coverage. Blocks, calls and compared values are recorded only inside marked functions, which the harness
  hands to the runtime as a sorted file of function ids.
- __No `inputs/` folder yet.__ Probes are plain C programs for now. Every probe has to finish within 10 seconds.
- __The target is pinned.__ The job used to clone rizin's master branch. Every rebuild quietly picked up whatever
  rizin merged that day, and coverage measured on one commit was compared with probes run on another. Now it fetches
  one exact commit. Moving on is changing one line.

```toml
environment = "buzzer"

prepare = """
git init -q $TARGET_DIR/src && \
cd $TARGET_DIR/src && \
git fetch -q --depth 1 https://github.com/rizinorg/rizin d78334182c2a69b4af798d8925d927396536d3a7 && \
git checkout -q FETCH_HEAD && \
CC=clang meson setup $TARGET_DIR/build --prefix=$INSTALL_DIR --libdir=lib --buildtype=debug \
    -Dc_args=-fpass-plugin=$BUZZ_PASS -Dc_link_args=-lbuzzrt && \
BUZZ_INDEX=$INDEX_DIR meson compile -C $TARGET_DIR/build && \
meson install -C $TARGET_DIR/build
"""

build_probe = '''
cd {probe_dir} && \
export PKG_CONFIG_PATH=$INSTALL_DIR/lib/pkgconfig && \
clang -O0 -g probe.c -o probe -I$INSTALL_DIR/include \
    $(pkg-config --cflags --libs $(ls $PKG_CONFIG_PATH | sed 's/[.]pc$//')) \
    -Wl,-rpath,$INSTALL_DIR/lib
'''
```

## The Report, For Real

This is a real report, from a dry run. The task was to make `ht_pp_update_key` take the branch where the old key
isn't in the table :

```
It called `ht_pp_update_key` 1 time.

call 1 :
ht_pp_update_key(ht={.capacity=16, .capacity_mask=15, .size=1, .growth_left=13, ...}, old_key=0x654ec2879021, new_key=0x654ec2879029)
├─ calcsize_key(ht=0x654ee804b2c0, k=0x654ec2879021) -> 0
├─ ctrl_table_lookup(ht=0x654ee804b2c0, key=0x654ec2879021, key_len=0) -> 15
└─ STOPPED at librz/util/ht/ht_inc.c:823: `if ((idx = ctrl_table_lookup(ht, old_key, old_key_size)) == INVALID_INDEX) {` : 15 == -1 was false
```

The table had one entry, the lookup found the key at slot 15, and that's why it never got to `return false`. The fix is
right there in the report : pass a key that isn't in the table. Exactly what I wanted it to look like.

# Driving The Agent

The agent doesn't pick its own work. The harness does. There are two kinds of tasks :

1. __Priming :__ every published function gets called at least once. Rizin has 5,187 of them. A priming task is done the
   moment the latest probe calls the function.
2. __Deepening :__ for every branch a published function reached, every way out of it that no probe ever took becomes
   a task, with the path directed report from above as feedback.

At first, deepening was supposed to start once everything was primed. At the speed the agent primes, that was a week
away. Now the two go on side by side, the next task is either one, picked at random.

Only the latest probe counts. An agent that wrote a good probe 10 turns ago and broke it since isn't done. There's no
turn limit and no limit on failed builds. This is a long horizon harness, fuzzers are expected to run for days. A task is
given up on in two cases : the agent stops working on it 5 times, or 5 probes ran without getting it done. No priming
task that got done ever needed more than 3 probes. The one task the agent never finished had it writing 35 probes over
2.5 hours, and it started looping in its thinking after its 5th.

Everything that matters survives a restart : the probes, coverage, which functions were primed, how many tasks are done.
When the target changes, every saved probe is run again to measure coverage on the new build. The agent's context
doesn't survive anything. Every task starts from a clean context, and if it fills up during a task, it's cleared and
the task is sent again. The transcript keeps everything, the agent keeps nothing.

The container is locked down this time : no network, no capabilities, a quarter of the machine's memory and CPU, and a
limit on processes so a fork bomb in a probe takes down only itself. The agent runs as an unprivileged user. No
spawning users of its own this time.

## Tools

These are the tools the agent ended up with :

- __`find_file`__ : files whose path matches a pattern, or a directory listing
- __`search_text`__ : grep
- __`find_function`__ : functions and macros by name, where each is defined, and whether a probe can call it
- __`find_type`__ : a type's definition, public or private. Or the published functions that take it, return it, or
  whose prototype matches a pattern
- __`find_calls`__ : who calls a function, or what it calls
- __`view_source`__ : a function or macro by name, or a file from a line
- __`write_probe`__ : compile a probe, run it once, report

## Tool Output Is The Prompt

The biggest lesson of this post. Everything a tool sends back goes straight into the context. A small model
doesn't skim past a confusing line, it believes it. It tries to make sense of it, and then it acts on it. Every
problem I had with the agent, I could trace back to something it read.

- __Paths.__ Early on, it kept saying _"I don't know what the working directory is"_. Now every tool description says
  what relative paths are relative to, and a wrong path says how it was resolved.
- __Errors in english.__ Errors used to mention JSON. The model doesn't write JSON, the server turns its calls into JSON,
  so that's the system leaking. Errors now talk about the agent's mistake, in plain english.
- __Pagination.__ Search results got huge, one grep was 8,000 tokens. So I showed 10 at a time with a `page` argument.
  The agent never paged. In 35 searches, not once. It repeated the same search instead. 17 times in a row for
  `stack_addr =`, getting the same 1 of 10 lines every time. It even wrote _"Let's check page 2."_ in its thinking, and
  then made the same call again without `page`. What fixed it : results are ranked by how close they are to the task,
  a page holds whole groups of equally close results, up to 50, and there's no `page` argument anymore. Calling the
  same tool again the same way shows the next ones. That's what the agent was trying to do all along.
- __Macros.__ `rz_io_bind_init` and `rz_analysis_value_free` are macros. The index only knows compiled functions, so
  `find_function` said they don't exist, and the agent kept hunting for them, search after search. Now every compiled file is run
  through the preprocessor again with its own flags (`-E -dD`), and every macro the build actually used goes into the
  index. That's 24,239 of them for rizin.
- __Private types.__ `RzAnalysis` is a typedef of `struct rz_analysis_t`, which is only defined in a private header.
  The installed headers can't tell you that, debug info can. The pass now records every named type in every file.
- __Duplicates.__ `rz_pvector_len` is `static inline` in a header, so every file including the header has its own copy.
  `find_function` showed 192 identical lines saying it's _"static, only callable from inside its own file"_, which is
  also wrong, a probe can call it by including the header. Now a definition shows once, and says how to use it.
- __Crashes.__ A probe that crashed lost everything it printed, the output was still sitting in a buffer. The agent then
  made the output up, quoted lines its probe never printed, and concluded _"then it *did* reach that line!"_. Probes now
  run with unbuffered output.

## Handing It What It Needs

If every task starts from nothing, the prompt better carry what the agent needs. So I mined the transcript for how the
agent actually used its tools.

- It makes one tool call per turn. 1,498 of 1,502 turns. Every lookup costs a whole model turn.
- On a new task, it mostly opens the same way : read the function's source, look up the types in its prototype, then
  write the probe. 152 of its 225 type lookups were for a type in the task function's own prototype.
- The function's source is small. Half of them are 12 lines or fewer.

The harness knows all of that before the task starts. So a priming task now comes with the function's whole source, and a
line for every type of the library in its prototype : what it is, whether it's private, and the published functions that
return one. That last part was the answer to the worst task of the run. The agent spent 3.7 hours and 28 calls looking for
a way to get an `RzAnalysisBlock`. Now the prompt says `rz_analysis_create_block(RzAnalysis *analysis, uint64_t addr,
uint64_t size)` returns one.

A deepening task gets all of that too, plus the source of the function the branch is in, and a probe to start from. The
harness remembers which probe first reached every branch, so the prompt can say : _this probe already gets to the branch,
base yours on it and get further_.

# Inference Troubles

Most of my time went here, and none of it was about the agent.

I started with `vllm-mlx` on a Mac, serving `gemma-4-26B-A4B`. The first problem : the agent got stuck writing
`[Calling tool: ...]` as plain text, again and again. The server's Gemma 4 tool parser was missing a flag saying it
supports the model's native tool call format. So earlier tool calls were turned into text when the history was sent
back. The model saw text where its tool calls were, and copied the text. One flag fixed it.

The second problem : every turn got slower. The prefix cache never stored a single entry, so every turn the whole prompt
was read again. 29 seconds before the first token at 6,400 tokens of context, and growing. Gemma 4 uses sliding window
attention in most of its layers, and the server's cache could only save a prompt by rewinding it after the response.
A sliding window cache can't be rewound, so it quietly skipped saving it.

I moved to LM Studio's headless server, still on MLX. Its cache handles sliding windows : on the second turn, 15,872 of
16,124 tokens came from the cache, and the first token came after 3.6 seconds. Two more surprises :

- Thinking was off. Gemma 4 needs a flag in its chat template, and LM Studio only sets it for models it ships itself. A
  small `model.yaml` fixed that.
- I loaded the model with 80,000 tokens of context. LM Studio quietly gave it 22,016, because it estimated that's what
  fits in memory. Prompts longer than that got their middle cut out, silently. Turns went to 60 seconds, and the agent
  lost most of its recent history without anyone noticing. A newer runtime respects the size you ask for, and 48k fits fine.

What I took from it : the harness can't trust the server. It sets the context size itself, and leaves explicit room
for tool results and the response, so nothing gets cut. A server error costs one turn, not the run. A response that
hits the output limit gets told the truth : _"Your last response reached its length limit while you were still
thinking, before you called any tool"_. Before, it got told _"No probe has run for this task yet"_, which it read as
"you already wrote one".

# Watching It Work

Here are two tasks from the run, at the speed they actually happened. The first one reads the source and writes a
probe :

{{< asciinema src="/data/writing-harness/task-rz-analysis-cc-max-arg.cast" rows="40" >}}

The second one looks up a type before writing its probe :

{{< asciinema src="/data/writing-harness/task-rz-analysis-create-function.cast" rows="40" >}}

Most priming tasks look like this. Over about a day of running :

- 406 priming tasks done, none given up
- 445 probes
- 5,718 of 573,051 ways out taken, 1% of all of rizin
- speed stayed flat at 13 to 14 tokens a second, whether the context had 2,000 tokens or 16,000

## Deepening

And then deepening started. This is the second deepening task the agent ever got, at the speed it happened. The target
is `return 0;` behind `if (!s || !s->x || !buf)` in `buffer_putalign` :

{{< asciinema src="/data/writing-harness/task-buffer-putalign-deepening.cast" rows="40" >}}

Its first probe passed `buf = NULL`, and the report came back with :

```
buffer_putalign(s={.x=0x7ffdcb1fb1be, .p=0, .n=10, .fd=1, .op=0x604f27a17160}, buf=NULL, len=5)
└─ STOPPED at librz/util/sdb/src/buffer.c:74: `if (!s || !s->x || !buf) {` : 0x7ffdcb1fb1be != 0x0 was true (s->x = 0x7ffdcb1fb1be)
```

`!s || !s->x || !buf` is three branches after compiling, one per condition, all on line 74. This task was the second
one, `!s->x`. Its thinking was confused by the wording, _"maybe it means the execution reached line 74 and then...
what?"_. But the value was right there : `s->x = 0x7ffdcb1fb1be`. The next probe set `s->x` to `NULL` :

```
buffer_putalign(s={.x=NULL, .p=0, .n=10, .fd=1, .op=0x648ca7080160}, buf="ABCDE", len=5)
└─ REACHED the target
```

That's the whole idea of this post, working, on a real target. In the first two hours, the agent reached 3 of the 6
deepening targets it got, in 1 or 2 probes each. Two it gave up on, both inside `cdb_findnext`. Not bad for a model that uses 4 billion parameters per token.

And then there are the tasks that don't go well.

- __Thinking loops.__ Every few hours the agent drafts its probe in its thinking, doubts it, and drafts it again.
  20,000 characters later it hits the output limit. In one of them it wrote 10 tool calls as code blocks inside its
  thinking, and called none of them.
- __Overthinking.__ `rz_analysis_esil_get_instruction_trace` took 2.5 hours. The agent decided it needed a fully
  working trace, which needs a working IO layer, which crashed probe after probe. Any call would have done, a zeroed trace and
  a negative index return early. I'm keeping that one though. Probes that use the API properly are worth more later.
- __Amnesia.__ Right after a context clear, it forgets `rz_analysis_new` exists, and starts over. That's part of why
  every task now starts from a clean context, with everything it needs in the prompt.

I didn't find these by looking at numbers. I had four agents read the transcript of the run, word by word, each looking
for a list of behaviours I was suspicious of. That's how I found most of the tool output problems above.

# Did It Find Anything?

To answer that, every probe was compiled and run again under valgrind, in a separate container. Another agent decided
for every crash and memory error whether it's the probe's fault or rizin's, and had to argue it from rizin's source.

Out of 319 probes, 271 ran clean, even under valgrind. 35 crashed or had memory errors. 33 of those were the probe misusing the API : freeing
memory rizin owns, reading internal structs wrong, passing garbage. That's expected, rizin is allowed to crash on those.
Two were real bugs :

- `ht_*_insert_kv_ex` never writes its `out_kv` output parameter. It passes `NULL` where it should pass `out_kv`, in the
  template every hash table type is built from. Nothing in rizin calls it, which is probably how it went unnoticed.
- `cdb_init` reads `c->map` before anything sets it, and can `munmap` garbage, when called exactly the way its own
  documentation shows.

Neither is a memory corruption bug in a parser. They're the kind of bug you find by calling every function once :
the code and its contract disagree. Finding the deep ones is what deepening is for.

{{< notice type="info" >}}
Probes crash because they misuse the API a lot more often than because the library is broken. Attributing a crash
needs more than a signal. Building rizin and the probes with AddressSanitizer would say who freed what, and where.
{{< /notice >}}

# What's Next

- __Deepening at scale.__ 4,781 functions are still waiting to be primed, and thousands of ways out are waiting to be
  taken. Some can't be, a `return NULL` after a failed allocation is out of a probe's reach.
- __AddressSanitizer.__ To tell probe bugs from library bugs without anyone reading the source.
- __Inputs.__ Probes that read files, so the agent can change the input without changing the program.

This was supposed to be the last post of the series. It's the last one where I knew where I was going. From here on,
we're both experimenting.
