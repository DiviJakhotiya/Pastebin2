# Personal Pastebin

A minimal self-hosted pastebin built exclusively for personal use. Don't even know if I will use it at all, will upgrade if I need to.

## Overview

This project is designed as a lightweight repository for storing notes, code snippets, prompts, logs, references, and other text that I frequently reuse. Fetches using Hashes in O(1) time 

The primary goal is organization rather than security or collaboration. It serves as a centralized place to keep context that can easily be retrieved and shared with AI agents or copied into conversations when needed.

## Design Goals

* Extremely simple architecture
* Fast and lightweight
* Minimal dependencies
* Easy to deploy anywhere, as a notepad 
* Easy to back up or migrate
* Simple API for storing and retrieving pastes

## Intended Use

This is **not** intended to be a public pastebin or secure secret manager.

Typical use cases include:

* Prompt engineering snippets
* LLM conversation context
* Code fragments
* Shell commands
* Documentation notes
* Research notes
* Configuration examples
* Reusable templates

Since the database contains no sensitive information, it can be copied or sent to different AI agents as contextual reference material whenever needed.


Rather than adding unnecessary complexity, the focus is on providing a dependable personal knowledge store that is always available.
