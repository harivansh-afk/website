+++
title = "caddy is cool"
date = 2026-12-05
+++

I've been using [Caddy](https://caddyserver.com) for the better part of a year now. If I'm being honest, I never *really* knew how it worked.

I want to dive into some of the cool things I learned about Caddy and how it replaced a 12k LOC project I built a couple of months ago.

I first learned about it when I bought a [DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) and started building the first version of my homelab. I asked Claude how I could serve my website from my Spark instead of Vercel. It set up a quick [`Caddyfile`](https://caddyserver.com/docs/caddyfile) and used something called an '[ACME](https://datatracker.ietf.org/doc/html/rfc8555) certificate' plus a [tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) into Cloudflare so the website would be served on my domain.

It did the job pretty well. I hit Let's Encrypt's rate limits at some point, which I also fixed with Claude.

I recently decided to stop using Claude for my [Nix](https://nixos.org/guides/how-nix-works/) repo (the dotfiles that control my homelab: my Mac server, my Spark and my personal MacBook Pro). I spent about two full days rewriting it from scratch and removed more than half of my slop dotfiles to get it to a point where I can manually read and maintain them.

This was a really fun exercise, and I learned a lot about the tools I use every day, such as Nix, [NixOS](https://nixos.org), [Tailscale](https://tailscale.com), [Neovim](https://neovim.io) and Caddy.

I'm going to dive deep into Caddy and a few adjacent topics in this essay to get across my learnings on why depth is important with software and how to avoid a descent into the slop-hole with AI.

## What is Caddy?

Caddy was originally built by [Matthew Holt](https://github.com/mholt) in 2015 as a side project because he wanted a way to quickly spin websites up and down during a tough semester.

The core of Caddy is only about 8k lines of Go (small in today's world). Most of its functionality, including everything I use it for, lives in modules like the HTTP app.

It's easily configured with a file called a `Caddyfile`, like so:

```text,name=Caddyfile
localhost {
    respond "hello world!"
}
```

It has a simple CLI with commands such as `caddy run`, `start`, `stop` and `reload`.

Running `caddy start` finds the `Caddyfile` we just wrote in your current directory, adapts it into Caddy's JSON config and instantiates the modules needed to start an HTTP server in the background.

Now if I visit `http://localhost:80` on my machine, I get redirected to `https://localhost` and see "hello world!" on the page.

Caddy has its own local certificate authority, which it uses here to sign a certificate for `localhost` so my browser trusts the page.

Pretty cool, isn't it?

{{ <photo src="hello-world.webp" alt="Hello world! served by Caddy on localhost" /> }}

You can do some other cool things with it out of the box, which you can read about in the [docs](https://caddyserver.com/docs/). I won't get into them here in the interest of time.

## How does it work?

Now we know we can serve websites on `localhost` from any machine (Linux, macOS or Windows). With Caddy's HTTP module you can do a lot more than this! You can serve websites to the public web and use ACME to get a certificate on the machine itself, which lets you serve your pages securely over HTTPS.

I just said a bunch of words here. Let's go from first principles.

Let's say I own `example.com`. How does a certificate authority like [Let's Encrypt](https://letsencrypt.org) know that I actually own this domain and can serve content on it?

This is where ACME *(Automatic Certificate Management Environment)* comes in. A TLS certificate is what binds a domain to a public cryptographic key, and ACME is a protocol that lets a server request and renew those certificates automatically, with no manual steps.

The certificate authority checks ownership with a challenge: it hands my server a random token and checks that I can publish it on my website (HTTP-01) or as a DNS TXT record (DNS-01).

When Caddy starts, it sees that you've configured a domain that needs HTTPS. It automatically starts an ACME workflow with the certificate authority (Let's Encrypt by default), gets a TLS certificate and serves the website on that domain directly from your server!

In my setup Caddy never does this. Cloudflare holds the certificate for my public sites, and NixOS's ACME module gets the certificates for my tailnet-only sites from Let's Encrypt through a DNS challenge, so I never have to open a port.

I'm not going to talk much about DNS in this one, but `example.com` also has to resolve to an IP address before anyone can find your server at all. This is where Cloudflare comes in. I use a Cloudflare Tunnel ([cloudflared](https://github.com/cloudflare/cloudflared)) to point the domain at my `localhost:80`, so the domain resolves to Cloudflare instead of my server.

The entire flow looks something like this:

{{ <diagram
  name="flow"
  label="Where TLS ends between the browser and Caddy"
  alt="The browser speaks HTTPS to Cloudflare, which holds the certificate, so TLS ends there. Cloudflare sends the request down an encrypted tunnel that cloudflared on the Spark dialed out, and cloudflared hands it to Caddy on port 80 as plain HTTP."
/> }}

And the `Caddyfile` looks pretty simple too:

```text,name=Caddyfile
http://example.com {
    bind 127.0.0.1
    root * /srv/site
    file_server
}
```

This is great. Now we have a simple way to host websites on a server and serve incoming traffic securely over HTTPS.

But what about post-quantum security?

For web pages there are two things we need to think about with Caddy:

- **Key exchange** (TLS 1.3): this is how a browser and server agree on a shared secret. A quantum computer breaks the classic elliptic-curve exchange, so someone can record your traffic today and decrypt it later. The fix is a hybrid called `X25519MLKEM768`, which runs X25519 and ML-KEM together. Caddy has had this on by default since v2.10!
- **Certificates**: this is how the server proves it's actually `example.com`. The signatures on these are also breakable, but there's nothing to harvest: an attacker needs a quantum computer at the moment they impersonate you, so record-now, decrypt-later doesn't apply. Post-quantum signatures are also huge (~2.4 KB vs 64 bytes), so nobody ships them yet. We don't really have to worry about this one (yet).

Fun fact: for my public sites none of this is Caddy's job, since TLS ends at Cloudflare. It only matters for the stuff I serve over Tailscale.

## Why is it cool?

Now that we know how Caddy works and how to serve a webpage with it, I want to talk a bit about why I think it's great, and the use case I recently found that led me to write this piece.

I built a project called [`sharefs`](https://github.com/harivansh-afk/sharefs) a few months ago on top of [dufs](https://github.com/sigoden/dufs), a Rust file server. It was a 12k LOC Rust system that let me share files and browse my filesystem on the web.

It mostly replaced Google Drive for me. It let me use my homelab as a central host to quickly share notes with my friends: I could jot down `.md` files in my favorite editor (Neovim) and generate a web link with a simple `share <filename>` command.

Dufs had a pretty clean web UI, uploads and search, and it supported WebDAV, so I could mount my Spark's filesystem in Apple's Finder with a simple `Command + K`. I added a CLI and HMAC-signed links so I could share a file straight from my terminal.

I'm not going to get much more into how it worked since it's not very relevant, but let's just say my work on it was a lot of Claude slop.

Introducing [`share`](https://gist.github.com/harivansh-afk/692299c86d8c2bb826e7630522bd8c18), a simple Bash script that does most of the same things in ~200 lines on top of Caddy.

The entire server turns into a single systemd unit running Caddy with read-only access to my root filesystem. You can run it with Nix using something like this:

{% <tabs names={["share.nix", "caddyfile"]}> %}

```nix,linenos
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

```text,linenos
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

{% </tabs> %}

Each link has its expiry time in the URL, so Caddy reads it with a regex and returns a 410 once that time has passed.

I also wrote a quick man page that shows how to use it:

{{ <photo src="man-share.webp" alt="The share man page" /> }}

You can serve a file with `share AGENTS.md`, and it renders perfectly in the browser:

{{ <photo src="share-file.webp" alt="A shared file open in the browser" /> }}

You can even share an entire directory with Caddy's built-in UI using `share <folder>`:

{{ <photo src="share-folder.webp" alt="A shared folder listing" /> }}

What's cool about `share` is that it doesn't snapshot the file or directory when I share it. It just adds a symlink to a directory that Caddy serves, so if I edit that file in Neovim, the link always serves the latest version.

It basically covers all my document-sharing needs.

## Closing

That's pretty much it.

I lost a few features, but I've come to realize that in the age of AI, less is more.

I spent this last year shipping (a lot) and made almost 22,000 commits on GitHub across several projects.

These past couple of months I've spent a lot more time understanding things deeply and less time shipping, and it's been a way to win back the things I love about computers. AI can be good, but as I've talked about [before](https://x.com/HarivanshRathi/status/2105361997776794095), it often dilutes the craft of engineering.

Going deeper into concepts makes you appreciate the technology that already exists before you try to create more.

Turns out, a lot of the things we need already exist.
