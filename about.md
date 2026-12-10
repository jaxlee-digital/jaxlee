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
    <p>I grew up in sunny Florida, spending my days with my family and learning to sail with my dad. Throughout high school and college, I pursued various professions in the sailing industry. Alongside coaching, I developed hands-on skills in rigging and custom sail design. That work lit a lifelong interest in fluid dynamics and sail design. I also competed internationally, with a career highlight being a third-place finish as crew in the Snipe World Championship in Oporto, Portugal.</p>

    <p>I majored in Computer Science at Eckerd College in St. Petersburg, and minored in sociology. After college, I embarked on a career in technology, specializing as a Ruby on Rails full-stack web developer, with a special interest in applications relating to pedagogy. Since 2016, I have been working remotely for Adafruit, where I develop educational content management tools focusing on accessibility, usability, and sustainability. Alongside my professional work, I have actively mentored women entering the tech industry. This commitment to mentorship was inspired by a leader in the Rails community who once helped me, a recent graduate, excel in technical interviews. In addition to my work at Adafruit, I collaborate with women-owned startups to help turn early-stage ideas into functional, web-based MVPs, bridging vision with practical, scalable solutions.</p>

    <p>After college, I moved to Boulder, Colorado, where I became passionate about snowboarding, hiking, biking, and traveling. After 13 years in Colorado, I returned to Bonita Springs, Florida, where I maintain my passion for doing all things outdoors.</p>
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
