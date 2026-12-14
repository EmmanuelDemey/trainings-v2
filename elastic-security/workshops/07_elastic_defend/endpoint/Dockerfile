FROM debian:12-slim

ARG AGENT_VERSION=9.5.6

RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
       systemd systemd-sysv ca-certificates curl procps iproute2 \
    && rm -rf /var/lib/apt/lists/*

RUN ARCH=$(uname -m | sed 's/aarch64/arm64/') \
    && curl -sSL -o /tmp/agent.tgz https://artifacts.elastic.co/downloads/beats/elastic-agent/elastic-agent-${AGENT_VERSION}-linux-${ARCH}.tar.gz \
    && mkdir /opt/elastic-agent-installer \
    && tar xzf /tmp/agent.tgz -C /opt/elastic-agent-installer --strip-components=1 \
    && rm /tmp/agent.tgz

STOPSIGNAL SIGRTMIN+3
CMD ["/sbin/init"]
