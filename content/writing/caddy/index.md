+++
title = "caddy is cool"
date = 2026-12-05
description = "i've been using caddy for the better part of a year now."

[extra]
published = "December 2026"
+++

i've been using [caddy](https://caddyserver.com) for the better part of a year now. i never REALLY knew how it worked if i'm being honest.

i first learned about it when i bought a [dgx spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) and started building the first version of my homelab. i asked claude how i could deploy my website from my spark instead of having it on vercel. it set up a quick [Caddyfile](https://caddyserver.com/docs/caddyfile) and used something called an '[ACME](https://datatracker.ietf.org/doc/html/rfc8555) certificate' + a [tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) into cloudflare so it should serve the website to my domain

it did the job pretty well. i had some issues with let's encrypt's rate limits which i dealt with later on again, using claude.

I recently decided to stop using claude for my [nix](https://nixos.org/guides/how-nix-works/) repo (my dotfiles which control my homelab - mac server, spark and my personal macbook pro). I spent about 2 full days rewriting the repo from scratch and removed more than half of my claude slop dotfiles to get it to a point of human readability and maintainability.

This was a really fun exercise and i learned a lot about the tools i use every day such as nix, [nixos](https://nixos.org), [tailscale](https://tailscale.com), [neovim](https://neovim.io) and caddy.

i wanna dive into some of the cool things i learned about caddy and how it replaced a 12k LOC project that i had built a couple months ago

## what is caddy?

It was originally built by [matthew holt](https://github.com/mholt) in 2015 as a side project because he wanted a way to quickly spin up and down websites during a tough semester.

the core of caddy is only about 13k lines of Go (small in today's world) excluding its modules like HTTP which give it most of its functionality for use cases such as mine.

and is easily configurable via something called a Caddyfile like so:

```text,name=Caddyfile
localhost {
    respond "hello world!"
}
```

it has a simple CLI with commands such as `caddy run`, `start`, `stop`, `reload` etc

you can use `caddy start` to start the caddyfile we just configured which it will automatically find in your cwd, load the json config and instantiate the required modules to start an http server in the background

now if i visit `http://localhost:80` on my machine, i will be redirected to `https://localhost` and be shown the "hello world" loaded into my webpage

caddy has its own local certificate authority which it uses here to sign a certificate for `localhost` so my browser trusts the page

pretty cool isn't it

<figure>
  <img src="hello-world.webp" width="538" height="240" alt="hello world! served by caddy on localhost" loading="lazy" decoding="async">
</figure>

you can do some other cool things with it out of the box which u can read about in the docs here that i won't get into in this writeup in the interest of time

## how does it work?

well now we know we can serve websites from any machine (linux/macos/windows) that has an ip address and serve them on `localhost`. With caddy's HTTP module u can do a lot more than this ! you can serve websites to the public web and use ACME to get a certificate on your machine itself which lets you securely use HTTPS on the pages you serve.

i just said a bunch of words here. let's go from first principles.

let's say i own `example.com`. How does a certificate authority like [let's encrypt](https://letsencrypt.org) know that i actually own this domain and can serve content on it?

this is where ACME comes in *(Automatic Certificate Management Environment).* it's a protocol that allows a server to automatically request and renew TLS certificates without having to manually go through a provider. A TLS certificate is what binds a domain to a public cryptographic key.

the certificate authority checks ownership with a challenge: it hands my server a random token and checks that i can publish it on my website (HTTP-01) or as a DNS TXT record (DNS-01).

When Caddy starts, it sees that you've configured a domain that needs HTTPS. It automatically initiates an ACME workflow with the certificate authority (by default let's encrypt), gets that TLS certificate and is able to serve the website to that domain directly off of your server ! in my setup caddy never does this, because cloudflare holds the certificate.

I'm not gonna talk too much about DNS in this one but you also need `example.com` to resolve to an IP address first to be able to find your server at all which is where cloudflare comes in. I personally use a cloudflare tunnel ([cloudflared](https://github.com/cloudflare/cloudflared)) to map my `localhost:80` to the domain record, so the domain resolves to cloudflare instead of my server.

the entire flow looks something like this:

<figure>
  <div class="diagram-scroll" role="region" aria-label="Where TLS ends between the browser and Caddy">
    <img src="/generated/diagrams/caddy/flow.svg" width="1119" height="179" alt="The browser speaks HTTPS to cloudflare, which holds the certificate, so TLS ends there. Cloudflare sends the request down an encrypted tunnel that cloudflared on spark dialed out, and cloudflared hands it to caddy on port 80 as plain HTTP." loading="lazy" decoding="async">
  </div>
</figure>

and the caddyfile looks pretty simple too:

```text,name=Caddyfile
http://example.com {
    bind 127.0.0.1
    root * /srv/site
    file_server
}
```

<figure>
  <img src="man-share.webp" width="2000" height="1223" alt="the share man page" loading="lazy" decoding="async">
</figure>

can be used to share a single file with `share <filename>` like so:

<figure>
  <img src="share-file.webp" width="1052" height="430" alt="a shared file open in the browser" loading="lazy" decoding="async">
</figure>

or even an entire directory with a snazzy ui with `share <folder>` like so:

<figure>
  <img src="share-folder.webp" width="2462" height="1740" alt="a shared folder listing" loading="lazy" decoding="async">
</figure>
