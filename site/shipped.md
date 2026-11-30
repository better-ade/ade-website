---
layout: page
title: "Shipped with ADE"
kicker: Shipped
permalink: /shipped/
description: "The products shipped with ADE: what each one is, and where it lives."
lead: "ADE is built with ADE. These are the products it shipped."
---

<div class="built-grid">
{% for p in site.data.built_with %}
<a class="built-card" href="{{ p.url }}" target="_blank" rel="noopener">
<div class="built-shot"><img src="{{ '/assets/img/built/' | relative_url }}{{ p.slug }}.jpg" alt="{{ p.name }}" loading="lazy" width="760" height="400"></div>
<div class="built-body"><h3>{{ p.name }}</h3><p>{{ p.blurb }}</p></div>
</a>
{% endfor %}
</div>
