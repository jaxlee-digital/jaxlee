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
    <p>I grew up in Florida. I spent my days with family and learned to sail with my dad. In high school and college, I worked in the sailing industry. I coached and learned rigging and custom sail design. This started a lifelong interest in fluid dynamics and sail design. I also competed internationally. My career highlight was a third-place finish as crew in the Snipe World Championship in Oporto, Portugal.</p>

    <p>I majored in Computer Science at Eckerd College in St. Petersburg and minored in sociology. I started a career in technology as a Ruby on Rails full-stack web developer. I am most interested in software for teaching and learning. Since 2016, I have worked remotely for Adafruit. I develop educational content management tools with a focus on accessibility, usability, and sustainability.</p>

    <p>I also mentor women entering the tech industry. A leader in the Rails community helped me excel in technical interviews when I was a recent graduate, and I wanted to do the same for others. Outside of Adafruit, I collaborate with women-owned startups to turn early-stage ideas into functional, web-based MVPs.</p>

    <p>After college, I moved to Boulder, Colorado. I spent 13 years there snowboarding, hiking, biking, and traveling. I eventually returned to Southwest Florida. I still spend as much time as possible outdoors.</p>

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
