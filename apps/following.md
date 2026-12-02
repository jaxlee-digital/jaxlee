---
layout: appslet
title: Following
section: apps
permalink: /apps/following/
description: Latest posts from feeds I follow. Refreshed every few hours.
---

{% assign data = site.data.feed_items %}
{% assign feeds = site.data.following.feeds %}

<p class="appslet-meta">
  {% if data.updated %}<strong>Updated:</strong> {{ data.updated | date: "%a, %b %-d, %-I:%M %p UTC" }} ·{% endif %}
  {{ feeds | size }} feeds ·
  <a href="{{ '/apps/following.opml' | relative_url }}">OPML</a>
</p>

<div class="following">
  <section class="following__items" aria-labelledby="following-latest">
    <h2 id="following-latest" class="visually-hidden">Latest posts</h2>
    {% if data.items and data.items.size > 0 %}
      {% assign current_day = "" %}
      {% for item in data.items %}
        {% assign day = item.date | date: "%A, %B %-d" %}
        {% if day != current_day %}
          {% unless forloop.first %}</ul>{% endunless %}
          <h3 class="following__day">{% if item.date %}{{ day }}{% else %}Undated{% endif %}</h3>
          <ul class="following__list">
          {% assign current_day = day %}
        {% endif %}
        <li class="following__item">
          <a class="following__title" href="{{ item.link }}" rel="noopener">{{ item.title | escape }}</a>
          <span class="following__source">{{ item.source | escape }}</span>
        </li>
        {% if forloop.last %}</ul>{% endif %}
      {% endfor %}
    {% else %}
      <p class="appslet-note">Nothing fetched yet. The feed job runs every 6 hours.</p>
    {% endif %}
  </section>

  <aside class="following__feeds" aria-labelledby="following-feeds">
    <h2 id="following-feeds">Feeds</h2>
    {% assign groups = feeds | group_by: "tag" %}
    {% for g in groups %}
      {% if g.name != "" %}<h3>{{ g.name | escape }}</h3>{% endif %}
      <ul>
        {% for f in g.items %}
        <li><a href="{{ f.site | default: f.feed }}" rel="noopener">{{ f.name | escape }}</a></li>
        {% endfor %}
      </ul>
    {% endfor %}
    {% if data.errors and data.errors.size > 0 %}
    <p class="following__errors">Last refresh failed for: {% for e in data.errors %}{{ e.name | escape }}{% unless forloop.last %}, {% endunless %}{% endfor %}.</p>
    {% endif %}
  </aside>
</div>
