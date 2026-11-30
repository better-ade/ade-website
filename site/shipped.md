---
layout: page
title: "Shipped with ADE"
kicker: Shipped
permalink: /shipped/
description: "The public projects built and released with ADE, each with its source and its releases on GitHub. ADE is built with ADE."
lead: "ADE is built with ADE. These are the projects it shipped."
---

{% for p in site.data.shipped %}- **{{ p.name }}**: {{ p.job }} [Source]({{ site.org_url }}/{{ p.name }}) &middot; [Releases]({{ site.org_url }}/{{ p.name }}/releases)
{% endfor %}
