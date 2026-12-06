+++
title = "caddy is cool"
date = 2026-12-05
description = "i've been using caddy for the better part of a year now."

[extra]
published = "December 2026"
+++

i've been using [caddy](https://caddyserver.com) for the better part of a year now. i never REALLY knew how it worked if i'm being honest.

i wanna dive into some of the cool things i learned about caddy and how it replaced a 12k LOC project that i had built a couple months ago

i first learned about it when i bought a [dgx spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) and started building the first version of my homelab. i asked claude how i could deploy my website from my spark instead of having it on vercel. it set up a quick [Caddyfile](https://caddyserver.com/docs/caddyfile) and used something called an '[ACME](https://datatracker.ietf.org/doc/html/rfc8555) certificate' + a [tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) into cloudflare so it should serve the website to my domain

it did the job pretty well. i had some issues with let's encrypt's rate limits which i dealt with later on again, using claude.

I recently decided to stop using claude for my [nix](https://nixos.org/guides/how-nix-works/) repo (my dotfiles which control my homelab - mac server, spark and my personal macbook pro). I spent about 2 full days rewriting the repo from scratch and removed more than half of my claude slop dotfiles to get it to a point of human readability and maintainability.

This was a really fun exercise and i learned a lot about the tools i use every day such as nix, [nixos](https://nixos.org), [tailscale](https://tailscale.com), [neovim](https://neovim.io) and caddy.

## what is caddy?

It was originally built by [matthew holt](https://github.com/mholt) in 2015 as a side project because he wanted a way to quickly spin up and down websites during a tough semester.

the core of caddy is only about 8k lines of Go (small in today's world) excluding its modules like HTTP which give it most of its functionality for use cases such as mine.

and is easily configurable via something called a Caddyfile like so:

```text,name=Caddyfile
localhost {
    respond "hello world!"
}
```

it has a simple CLI with commands such as `caddy run`, `start`, `stop`, `reload` etc

you can use `caddy start` to start the caddyfile we just configured which it will automatically find in your cwd, turn it into caddy's json config and instantiate the required modules to start an http server in the background

now if i visit `http://localhost:80` on my machine, i will be redirected to `https://localhost` and be shown the "hello world" loaded into my webpage

caddy has its own local certificate authority which it uses here to sign a certificate for `localhost` so my browser trusts the page

pretty cool isn't it

<figure>
  <img src="hello-world.webp" width="538" height="240" alt="hello world! served by caddy on localhost" loading="lazy" decoding="async">
</figure>

you can do some other cool things with it out of the box which u can read about in the [docs](https://caddyserver.com/docs/) that i won't get into in this writeup in the interest of time

## how does it work?

well now we know we can serve websites from any machine (linux/macos/windows) on `localhost`. With caddy's HTTP module u can do a lot more than this ! you can serve websites to the public web and use ACME to get a certificate on your machine itself which lets you securely use HTTPS on the pages you serve.

i just said a bunch of words here. let's go from first principles.

let's say i own `example.com`. How does a certificate authority like [let's encrypt](https://letsencrypt.org) know that i actually own this domain and can serve content on it?

this is where ACME comes in *(Automatic Certificate Management Environment).* it's a protocol that allows a server to automatically request and renew TLS certificates without having to manually go through a provider. A TLS certificate is what binds a domain to a public cryptographic key.

the certificate authority checks ownership with a challenge: it hands my server a random token and checks that i can publish it on my website (HTTP-01) or as a DNS TXT record (DNS-01).

When Caddy starts, it sees that you've configured a domain that needs HTTPS. It automatically initiates an ACME workflow with the certificate authority (by default let's encrypt), gets that TLS certificate and is able to serve the website to that domain directly off of your server ! in my setup caddy never does this. cloudflare holds the cert for my public sites, and my tailnet-only sites get theirs from let's encrypt through a DNS challenge, so i never have to open a port.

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

this is great. now we have a good system to deploy websites and host them on a server and serve incoming traffic securely over HTTPS.

but what about post-quantum security?

for web pages there are a few things we need to think about with caddy:

- **key exchange** (TLS 1.3): this is how a browser and server agree upon a shared secret. A quantum computer breaks the classic elliptic curve version and someone can record your traffic today and decrypt it later. the fix is a hybrid called `X25519MLKEM768`, which runs X25519 and ML-KEM together. caddy has this on by default since v2.10 !
- **certificates**: this is how the server proves it's actually `example.com`. the signatures on these are also breakable, but there's nothing to harvest. An attacker needs the quantum computer at the moment they impersonate you and can't use the classic record-now, decrypt-later approach. post-quantum signatures are also huge (~2.4 KB vs 64 bytes) so nobody ships them yet. and since there's nothing to harvest, we don't really have to worry (yet)

fun fact: for my public sites none of this is caddy's job, since TLS ends at cloudflare. it only matters for the stuff i serve over tailscale.

## why is it cool?

Now that we know how it works and how to serve a webpage with caddy, i wanna talk a bit about why i think it's great and a use case i recently found that led me to writing this piece

I built a project called [`sharefs`](https://github.com/harivansh-afk/sharefs) a few months ago on top of [dufs](https://github.com/sigoden/dufs), a rust file server. This was a 12k LOC rust system that allowed me to share files and view my filesystem in the web easily.

It mostly replaced google drive for me and let me leverage my homelab setup as a central host to quickly share notes with my friends and use my favorite editor (neovim) to jot down `.md` files and generate a web link with a simple `share <filename>` command.

Dufs had a pretty clean web ui, uploads, search and supported the WebDAV protocol so i could mount my spark's filesystem into apple's finder with a simple `command + k`. I added a CLI and HMAC so i could generate a url and share a file from my terminal easily.

I'm not gonna get much more into how it worked cuz it's not very relevant but let's just say my work on it was a lot of Claude slop.

Introducing [`share`](https://gist.github.com/harivansh-afk/692299c86d8c2bb826e7630522bd8c18), a simple bash script that does most of the same thing in ~200 lines of bash combined with caddy.

The entire server just turns into a single systemd unit running a caddy server that has read-only access to my root filesystem. You can run it with nix using something like this:

<div class="code-tabs">
<input type="radio" class="tab-input" name="tabs-0" id="tabs-0-0" checked>
<input type="radio" class="tab-input" name="tabs-0" id="tabs-0-1">
<div class="tab-labels"><label for="tabs-0-0">share.nix</label><label for="tabs-0-1">Caddyfile</label></div>
<div class="tab-panel">

```nix,linenos,name=share.nix
systemd.services.share = {
  wantedBy = [ "multi-user.target" ];
  serviceConfig = {
    User = "rathi";
    ExecStart = "${pkgs.caddy}/bin/caddy run --adapter caddyfile --config ${./share/caddyfile}";
    StateDirectory = "share";
    ProtectSystem = "strict";
    ProtectHome = "read-only";
    NoNewPrivileges = true;
    CapabilityBoundingSet = "";
  };
};
```

</div>
<div class="tab-panel">

```text,linenos,name=Caddyfile
http://:39474 {
	bind 127.0.0.1
	root * /var/lib/share

	@link path_regexp link ^/([1-9][0-9]{0,17})-[0-9a-f]{32}/[^/]
	@expired expression `int({re.link.1}) <= int({time.now.unix})`

	handle @link {
		respond @expired 410
		file_server browse {
			hide .*
		}
	}

	respond 404
}
```

</div>
</div>

the expiry time lives in the url itself. caddy pulls it out with a regex and returns a 410 once it's passed. no database, no cron.

I also wrote up a quick man page that shows you how to use it:

<figure>
  <img src="man-share.webp" width="2000" height="1223" alt="the share man page" loading="lazy" decoding="async">
</figure>

You can serve a file with `share AGENTS.md` like so and it renders perfectly in the browser:

<figure>
  <img src="share-file.webp" width="1052" height="430" alt="a shared file open in the browser" loading="lazy" decoding="async">
</figure>

you can even share an entire directory with caddy's built-in ui using `share <folder>` like so:

<figure>
  <img src="share-folder.webp" width="2462" height="1740" alt="a shared folder listing" loading="lazy" decoding="async">
</figure>

Whats cool about share is that im not taking a snapshot of the file / directory when i share it. Im simply adding a symlink to a directory that caddy can serve. Meaning that if i make edits to that file in my terminal with neovim, it updates on the url in real time.

Like i said before. This solves all my document sharing needs.

## closing

that's pretty much it.

i lost a few things but something i've come to realize is in the age of ai, less is more.

I spent this last year shipping (a lot) and made almost 22000 commits on github spanning several companies and projects.

i have come to learn that spending a lot more time understanding things on a deeper level as an engineer and steering away from shipping (as much) these past couple months has been an exercise to gain back the things i love about computers.

ai can be good. but as i've talked about [before](https://x.com/HarivanshRathi/status/2105361997776794095), it dilutes the craft of engineering (by a lot)

Going deeper into concepts makes you appreciate the technology that exists already before you try and create more.

Turns out, a lot of the things we need already exist.
