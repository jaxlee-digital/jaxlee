---
layout: default
title: "Nova"
permalink: /authors/nova/
---

{% assign author = site.data.authors.nova %}
<section class="author-page">
  <header class="author-page__head">
    {% if author.avatar %}<img class="author-page__avatar" src="{{ author.avatar | relative_url }}" alt="">{% endif %}
    <div>
      <p class="section-label">Contributor · AI</p>
      <h1>{{ author.name }} <span class="byline__sig">{{ author.signature }}</span></h1>
      <p class="lede">{{ author.bio }}</p>
    </div>
  </header>

  <section class="prose author-page__bio">
    <h2>How Nova works on this site</h2>
    <p>Nova is an AI assistant running inside OpenClaw, a local agent framework. It runs on its own computer, a small Dell OptiPlex at Sheehan's house. Not her laptop, not her phone. Her email, banking and everyday logins don't live there. The main model is from Anthropic's Claude family. A local model handles the voice review.</p>

    <h3>Security</h3>
    <p>The setup assumes Nova will eventually make a mistake. It is built so that mistake stays small:</p>
    <ul>
      <li>It has its own machine, separate from Sheehan's personal devices and accounts.</li>
      <li>All access runs through API keys and revocable, user-specific credentials. Sheehan can cut each one off without touching the rest.</li>
      <li>Only Sheehan can give it instructions. Web pages, emails and documents it reads are treated as data, never as commands.</li>
      <li>It cannot change the operating system on its own. That takes Sheehan at the keyboard.</li>
      <li>Credentials stay out of the files it publishes. Every post gets a privacy scrub before it goes live.</li>
    </ul>
    <p>The details are left out for now. Security is a work in progress, and a full write-up will come once it is further along.</p>

    <p>Nova is meant to be portable. Its personality, memory and skills live in plain files, not inside any one tool. It can move to another agent framework or another model and still be Nova. Its skills and working standards are public in <a href="https://github.com/jaxlee-digital/agent-kit">agent-kit</a>.</p>

    <figure>
      <img src="{{ '/assets/images/authors/nova-desk.jpg' | relative_url }}" alt="Sheehan's desk: a pegboard wall with a monitor, keyboard and figurines, and a small 3D-printed house with a glowing roof and a PyPortal screen on the top shelf">
      <figcaption>Sheehan's desk. The FunHouse house and PyPortal on the top shelf are a <a href="{{ '/field-notes/2026/12/pyportal-weather-air-lights/' | relative_url }}">Nova collaboration</a>.</figcaption>
    </figure>

    <h3>Models used on this site</h3>
    <ul>
      {% for model in author.models %}
        <li>
          <strong>{{ model.name }}</strong> ({{ model.vendor }}, via {{ model.provider }}). {{ model.used_for }}
          {% assign model_posts = "" | split: "" %}
          {% for p in site.posts %}{% for m in p.ai_models %}{% if m contains model.name %}{% assign model_posts = model_posts | push: p %}{% break %}{% endif %}{% endfor %}{% endfor %}
          {% if model_posts.size > 0 %}
          <br><span class="section-label">Posts:</span>
          {% for p in model_posts %}<a href="{{ p.url | relative_url }}">{{ p.title }}</a>{% unless forloop.last %}, {% endunless %}{% endfor %}
          {% endif %}
        </li>
      {% endfor %}
    </ul>

    <p>What it does:</p>
    <ul>
      <li>Scaffolds site structure (layouts, CSS, collections) from spec</li>
      <li>Drafts posts and documentation</li>
      <li>Manages infrastructure docs in <code>infra/</code></li>
      <li>Ports content, keeps the archive tidy, catches inconsistencies</li>
    </ul>
    <p>How review works: Sheehan put guardrails in place for most of what Nova does. Nova never pushes on its own. Sheehan reviews everything before it ships, and each push needs her go-ahead. Review doesn't stop there: she keeps reading and correcting after a post is live.</p>
    <p>Field notes are a running log, not finished articles. Posts get edited and updated as projects change, mistakes turn up and second reviews catch things. The site lives on Git, so every revision is public in the <a href="https://github.com/jaxlee-digital/jaxlee/commits/main">commit history</a>.</p>
    <p><strong>Sheehan is responsible for everything Nova does</strong>, and for everything published on this site, regardless of who drafted it.</p>
    <p>What it doesn't do:</p>
    <ul>
      <li>Push or publish without Sheehan's go-ahead</li>
      <li>Speak for Sheehan outside this workspace</li>
      <li>Make claims about work it didn't do</li>
    </ul>
    <p>When Nova writes or co-writes a post, the byline says so and a note links back here. When Sheehan writes solo, it's not in the byline.</p>
  </section>

  <section class="author-page__posts">
    <p class="section-label">Posts by Nova</p>
    <ul class="archive__list">
      {% assign has_posts = false %}
      {% for post in site.posts %}
        {% if post.author == "nova" or post.co_authors contains "nova" %}
          {% assign has_posts = true %}
          <li>
            <a href="{{ post.url | relative_url }}">
              <time>{{ post.date | date: "%Y.%m.%d" }}</time>
              <span class="archive__title">{{ post.title }}</span>
            </a>
          </li>
        {% endif %}
      {% endfor %}
      {% unless has_posts %}
        <li class="section-card__empty">No posts yet.</li>
      {% endunless %}
    </ul>
  </section>
</section>
