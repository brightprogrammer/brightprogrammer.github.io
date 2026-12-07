---
author: "Siddharth Mishra"
title: "Lambda Calculus - Grammar & Terms"
series: "Lambda Calculus"
seriesPart: 1
date: "2025-02-04"
description: "Notes On Lambda Calculus"
tags: [
    "lambda calculus",
    "grammar",
    "language",
    "automata-theory",
    "theory-of-computing",
]
categories: [
    "Lambda Calculus Notes",
]
---

# Introduction

Lambda calculus, just like any other programming language out there is a programming language. In fact it's the simplest
programming language there is. It's even simpler than assembly.

{{< notice type="tip" >}}
Whenever we compare something, it must be in respect with some common property.
Saying one this is better than other, or one is easier than other is meaningless.
{{< /notice >}}

Lambda calculus is simpler than any language with respect to types of instructions available. Lambda calculus
has just two instructions :

- $\textbf{Abstraction}$ : An abstraction is very much like a `printf` statement in C. You create places that you can replace something with.
                Consider the format string `add = "(%d+%d)"`. This is a lambda abstraction to add two numbers.
                I'm just saying numbers, because _type information_ does not come naturally in lambda calculus. There is another branch
                of lambda calculus named "Typed Lambda Calculus".
- $\textbf{Application}$ : Application is analogous to replacing the _placeholders_ in the format with their corresponding stringified values.
                So, considering abstraction `add = "(%d+%d)`, when `(2, 3)` is applied to it, it'll look like `printf(add, 2, 3)` or,
                if we inline the `add` string, it'll look like `printf("(%d+%d)", 2, 3)`. The brackets are unnecessary though.
                
More on these later.

{{< notice type="info" >}}
Calculus is when you just play with symbols without any actual computation or expression evaluation.
{{< /notice >}}

## The Language

Like any other programming language, lambda calculus has a grammar, which can be loosely written like this :

\\[
\begin{align}
\text{Expression} & ::= x \mid (\lambda x. M) \mid (M \ N) \\\\
\text{Variable} & ::= x, y, z, \dots \\\\
\end{align}
\\]

More precisely, it can be defined inductively as follows :

> DEFINITION[$\ ^{[1]}$](#references) : _Lambda_ terms are words over the following alphabet :  
> \\[
> \begin{aligned}
> & v_0, v_1, ... & variables, \\\\
> & \lambda & abstractor, \\\\
> & (\quad , \quad) & parenthesis
> \end{aligned}
> \\]
> 
> The set of lambda terms $\Lambda$ is defiend inductively as follows :
> 
> \\[
> \begin{align}
> x \ & \epsilon \ \Lambda; & \text{variable}\\\\
> M \ & \epsilon  \ \Lambda \rightarrow (\lambda x . M) \  \epsilon \  \Lambda; & \text{abstraction of M over x} \\\\
> M \ , \  N & \  \epsilon \ \Lambda \rightarrow (M N) \  \epsilon  \  \Lambda; & \text{application of M over N}
> \end{align}
> \\]

## Examples

- $xx$ is application of $x$ over $x$ (itself). This is like a constant term, $x$ already has a pre-defined value, and it cannot be changed.
- $\lambda x . x x$ is an abstraction over $x$ that applies $x$ to itself. Considering $xx$ as $M$, this can be re-written as $\lambda x . M$
- $\lambda x . x$ is called the identity abstraction or function.

{{< notice type="info" >}}
Anything that comes after the $.$ (dot) is the body of that abstraction. This can get a bit messy later on when dealing with second or higher 
order abstractions.
{{< /notice >}}

An example of lambda abstraction : $\lambda x . \lambda y . y x$. We try to avoid using brackets in lambda abstractions
by convention. It's not invalid to re-write this abstraction as $\lambda x . (\lambda y . y x)$. When stuck in situations like these,
try to visualize these abstractions as follows :

```mermaid
graph TD;
    lx["$\lambda x . \lambda y . y x$"]

    lx_head["$\lambda x$"]
    lx_body["$\lambda y . y x$"]
    
    ly_head["$\lambda y$"]
    ly_body["$y x$"]

    lx -- Head --> lx_head
    lx -- Body --> lx_body

    lx_body -- Head --> ly_head
    lx_body -- Body --> ly_body
```

Notice how anything that came after a $.$ (dot) is a body of abstraction over it's arguments.

The same abstraction can be re-written as $\lambda x y . y x$. The corresponding english translation will be :

> Take two lambda terms $x$ and $y$ and apply $y$ over $x$.

In code this might look like this :

```c
// functional programming in C 101
void l(void(*x)(), void(*y)(void(*)())) {
    y(x);
}
```

I guess this is why lambda calculus was created, to write programs faster :rofl:.

Now, let's take example of $\lambda x . x (\lambda y . y)$.

```mermaid
graph TD;
    lx["$\lambda x . x (\lambda y . y)$"]

    lx_head["$\lambda x$"]
    lx_body["$x (\lambda y . y)$"]
    
    lx_body_1["$x$"]
    lx_body_2["$(\lambda y . y)$"]
    
    ly_head["$\lambda y$"]
    ly_body["$y$"]

    lx -- Head --> lx_head
    lx -- Body --> lx_body

    lx_body --> lx_body_1
    lx_body --> lx_body_2

    lx_body_2 -- Head --> ly_head
    lx_body_2 -- Body --> ly_body
```

Now, let's take example of $(\lambda x . x)(\lambda y . y)$.

```mermaid
graph TD;
    lr["$(\lambda x . x)(\lambda y . y)$"]
    lx["$(\lambda x . x)$"]
    ly["$(\lambda y . y)$"]

    lr --> lx
    lr --> ly

    lx_head["$\lambda x$"]
    lx_body["$x$"]
    
    ly_head["$\lambda y$"]
    ly_body["$y$"]

    lx -- Head --> lx_head
    lx -- Body --> lx_body
    
    ly -- Head --> ly_head
    ly -- Body --> ly_body
```

# Some Axioms Of Lambda Terms

The following axioms help establish equivalence relations in lambda calculus.

\\[
\begin{align}
(\lambda x . M) N & \stackrel{\beta}{=} M[x := N]                                  & (\beta\text{-conversion}) \\\\
M                 & = M                                          & (\text{reflexivity}) \\\\
M = N             & \implies N = M                               & (\text{symmetricity}) \\\\
M = N, N = L      & \implies M = L                               & (\text{transitivity}) \\\\
M = N             & \implies MZ = NZ \\\\
M = N             & \implies ZM = ZN \\\\
M = N             & \implies \lambda x . M \stackrel{\eta}{=} \lambda x . N       & (\text{rule}-\xi)
\end{align}
\\]

{{< notice type="info" >}}
There is no special meaning to any symbol you see, other than historical conventions. There is no
special meaning to $\beta$ or $\xi$ or $\lambda$, or any other symbol you see, until unless stated
otherwise.
{{< /notice >}}

Now notice how axioms $7$, $8$ and $9$ give another property to the language of lambda expressions.
Lambda terms hold equivalence relation over $=$ (conversion).

{{< notice type="info" >}}
An equivalence relation is any relation $R$ that holds the following three properties over it's
domain :
- $aRa$ or reflexivity, meaning related to self.
- $aRb \implies bRa$ or symmetricity. It's like mirroring the relation about $R$.
- $aRb, bRc \implies aRc$ or transitivity. Think of it like a fluid flowing through two pipes having a common joint.
Fluid flowing through one point will surely reach another point given the fluid flow is unidirectional.
{{< /notice >}}

From what I know, an equivalence relation is really useful to break up a very large domain to smaller chunks,
if it has some special properties. These smaller sets of a bigger set are called [equivalence classes](https://en.wikipedia.org/wiki/Equivalence_class).
In an equivalence class, all objects are equivalent to each other, but not with other equivalence classes.

An easy to imagine example will be that of equilateral triangles and triangles similar to one with sides $(3, 4, 5)$
The set of equilateral triangles make an equivalence class of triangles, wherein each triangle is similar to the other,
but at the same time, none of it will be similar to any triangle that is similar to $(3, 4, 5)$. I think this relation of convertibility
can also be used to break the domain of all possible lambda expressions to smaller ones with similar properties.

The thing that I find interesting about lambda calculus is how logic appears out of combinations of terms. We can build all basic
logic gates by some very basic abstractions.

# References

- [1] - Chapter 2 - Lambda Calculus, it's Syntax and Semantics - Henk P. Barendregt
