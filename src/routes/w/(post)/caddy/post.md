i've been using [caddy](https://caddyserver.com) for the better part of a year now. i never REALLY knew how it worked if i'm being honest.

i first learned about it when i bought a [dgx spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) and started building the first version of my homelab. i asked claude how i could deploy my website from my spark instead of having it on vercel. it set up a quick [Caddyfile](https://caddyserver.com/docs/caddyfile) and used something called an ‘[ACME](https://datatracker.ietf.org/doc/html/rfc8555) certificate’ + a [tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) into cloudflare so it should serve the website to my domain

it did the job pretty well. i had some issues with rate limits which i dealt with later on again, using claude. never really had any issues

I recently decided to stop using claude for my [nix](https://nixos.org/guides/how-nix-works/) repo (my dotfiles which control my homelab - mac server, spark and my personal macbook pro). I spent about 2 full days rewriting the repo from scratch and removed more than half of my claude slop dotfiles to get it to a point of human readability and maintainability.

This was a really fun exercise and i learned a lot about the tools i use every day such as nix, [nixos](https://nixos.org), [tailscale](https://tailscale.com), [neovim](https://neovim.io) and caddy.

i wanna dive into some of the cool things i learned about caddy and how it by itself replaced a 12k LOC project that i had built a couple months ago

## what is caddy?

It was originally built by matthew holt in 2015 as a side project because he wanted a way to quickly spin up and down websites during a tough semester.

the core of caddy is only 14k lines of Go (small in today's world) excluding its modules like HTTP which give it most of its functionality for use cases such as mine.

and is easily configurable via something called a Caddyfile like so:

```jsx
localhost {
    respond "hello world!"
}
```

it has a simple CLI with commands such as `caddy run`, `start`, `stop`, `reload` etc

you can use `caddy start` to start the caddyfile we just configured which it will automatically find in your cwd, load the json config and instantiate the required modules to start an http server in the background

now if i visit `http://localhost:80` on my machine, i will be redirected to `https://localhost:80` and be shown the “hello world” loaded into my webpage

caddy has its own local certificate authority which it uses here to send me to a secure domain where i can view my data safely

pretty cool isn't it

&lt;screenshot of hello world web page&gt;

you can do some other cool things with it out of the box which u can read about in the docs here that i won't get into in this writeup in the interest of time

## how does it work?

well now we know we can serve websites from any machine (linux/macos/windows) that has an ip address and serve them on `localhost`. With caddy’s HTTP module u can do a lot more than this ! you can serve websites to the public web and use ACME to create a certificate on your machine itself which lets you securely use HTTPS on the pages you serve.

i just said a bunch of words here. let's go from first principles.

let's say i visit `example.com`. How does a certificate authority like [let's encrypt](https://letsencrypt.org) know that i actually own this domain and can serve content on it?

this is where ACME comes in *(Automatic Certificate Management Environment).* it's a protocol that allows a server to automatically control and obtain TLS certificates without having to manually go through a provider. You need a TLS certificate to be able to bind a domain to a public cryptographic key.

When Caddy starts, it sees that you've configured a domain that needs HTTPS. It automatically initiates an ACME workflow with the certificate authority (by default let's encrypt), gets that TLS certificate and is able to serve the website to that domain directly off of your server !

I'm not gonna talk too much about DNS in this one but you also need `example.com` to resolve to an IP address first to be able to find your server at all which is where cloudflare comes in. I personally use a cloudflare tunnel ([cloudflared](https://github.com/cloudflare/cloudflared)) to map my `localhost:80` to the domain record.

the entire flow looks something like this:

![The browser speaks HTTPS to cloudflare, where TLS ends. Cloudflare sends the request down a tunnel that cloudflared on spark dialed out. cloudflared hands it to caddy on port 80, which routes hari.cafe to file_server and share.harivan.sh to the link server, which serves symlinks from /var/lib/share.](./flow.svg)

and the caddyfile looks pretty simple too:

```jsx
example.com {
    tls {
        dns cloudflare {env.CLOUDFLARE_API_TOKEN}
    }

    reverse_proxy localhost:80
}
```

![the share man page](./man-share.png)

can be used to share a single file with `share <filename>` like so:

![a shared file open in the browser](./share-file.png)

or even an entire directory with a snazzy ui with `share <folder>` like so:

https://share.harivan.sh/1797116918-d7d8a4be0cb03bb10c15f208fbe98439/skills/

![a shared folder listing](./share-folder.png)
