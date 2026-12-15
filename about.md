---
layout: default
title: About
permalink: /about/
---

<section class="about">
  <h1>About</h1>

  <figure class="about__portrait">
    <img src="{{ '/assets/images/sheehan-club/portrait.jpeg' | relative_url }}" alt="Portrait">
  </figure>

  <div class="about__body">
    <p>I grew up in Florida, spending my days with family. In high school and college, I worked in the sailing industry. I coached, but I really learned rigging and sail design from a lifetime of sailing with my dad: an Olympian, to mention one of his least impressive accomplishments in a life dedicated to learning, excelling and bringing the community along with him. That gave me a lifelong interest in fluid dynamics. I also competed internationally. My career highlight was a third-place finish as crew in the Snipe World Championship in Oporto, Portugal.</p>

    <p>I majored in Computer Science at Eckerd College in St. Petersburg and minored in sociology. I started a career in technology as a Ruby on Rails full-stack web developer. I am most interested in software for teaching and learning. Since 2016, I have worked remotely for Adafruit. I develop educational content management tools with a focus on accessibility, usability, and sustainability.</p>

    <p>I mentor women entering tech because someone in the Rails community did that for me, thus resulting in helping a few women startup founders lay their foundation.</p>

    <p>After college, I moved to Boulder, Colorado. I spent 13 years there snowboarding, hiking, biking, and traveling. I eventually returned to Southwest Florida. I still spend as much time as possible outdoors. These days most weekends are on the water, running the mangrove islands out of Goodland with my husband, my kid and a dog or two.</p>

    <p>Most days at my desk, I'm maintaining the Adafruit Learning System and trying to learn and stay on top of an ever-changing software landscape. Professionally, and probably the thing I have spent the most time on, I am a classically trained software developer. But I have passions, and I dabble: a soldering iron, a 3D printer and <a href="{{ '/authors/nova/' | relative_url }}">Nova</a>, building things like <a href="{{ '/field-notes/2026/12/pyportal-weather-air-lights/' | relative_url }}">a little house that tells me when to open a window</a>. I like owning my stuff: my photos, my data and the servers they run on.</p>

  </div>

  <aside class="about__links">
    <h3>Elsewhere</h3>
    <ul>
      <li><a href="{{ '/resumes/consulting/' | relative_url }}">Consulting</a></li>
      <li><a href="{{ '/resumes/sailing/' | relative_url }}">Sailing résumé</a></li>
      <li><a href="https://www.flickr.com/people/127544400@N03/" rel="me">Photo library on Flickr</a></li>
      <li><a href="{{ '/authors/sheehan/' | relative_url }}">My posts</a></li>
      <li><a href="{{ '/authors/nova/' | relative_url }}">Nova (AI assistant)</a></li>
    </ul>
  </aside>

  <img class="neka-peek neka-peek--about" src="{{ '/assets/images/icons/neka/profile.png' | relative_url }}" alt="" aria-hidden="true">
</section>

<section class="prose contact-inline" id="contact">
  <h2>Get in touch</h2>
  <p>Questions, project ideas, or just saying hi. Send a note and I'll reply within a couple of days.</p>
  {% include contact-form.html %}
</section>
