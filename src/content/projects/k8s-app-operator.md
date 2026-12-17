---
title: Kubernetes App Operator
summary: A Go operator built on controller-runtime that manages an application's full lifecycle from one AppInstance custom resource, with status conditions, events and a real-cluster CI job.
order: 7
repo: k8s-app-operator
stack: [Go, Kubernetes, controller-runtime, CRDs, CEL, Helm, envtest, kind]
categories: [distributed]
highlights:
  - { value: '11', label: 'envtest integration tests' }
  - { value: 'SSA', label: 'server-side apply for every child' }
  - { value: 'kind', label: 'end-to-end CI on a real cluster' }
---

## The problem

Deploying an application on Kubernetes means keeping a Deployment, a Service and a ConfigMap in step with each other. An operator turns that into one declarative object and a control loop that keeps reality matching it.

## How it works

You declare an `AppInstance` with an image, replicas, ports, environment, config files and an upgrade strategy. The controller turns it into a ConfigMap, a Service and a Deployment, and reports progress back on the `AppInstance` status.

One reconcile:

1. Read the `AppInstance` directly from the API server, not the cache, so decisions never rest on a stale status.
2. Handle deletion through a finalizer, letting the garbage collector remove children through owner references.
3. Validate what the CRD schema cannot express, and report `Degraded / InvalidSpec` with an event instead of retrying forever.
4. Apply the ConfigMap, Service and Deployment with **server-side apply**, comparing before and after to emit the right event: `Created`, `Scaled`, `Upgraded` or `ConfigChanged`.
5. Derive status conditions from the Deployment's rollout state.

## Key decisions

- **Never take over foreign objects.** If a child's name already belongs to something the operator does not own, it stops with `ResourceConflict` instead of overwriting it.
- **Config changes roll pods.** A hash of the config goes into the pod template, so changing a config file triggers a rollout.
- **`scale` subresource**, so `kubectl scale appinstance/hello --replicas=4` works like it does for a Deployment.
- **Validation in two layers**: OpenAPI rules plus a CEL rule in the CRD, and controller-side checks for what the schema cannot express.

## Testing

The integration tests start a real kube-apiserver and etcd with envtest and run the real controller against them, in parallel, one namespace per test. They cover creation, readiness, scaling, rolling and recreate upgrades, invalid specs, foreign-resource conflicts, recreating deleted children, stalled rollouts and teardown.

envtest does not run pods or the garbage collector, so a second CI job installs the Helm chart on a kind cluster, waits for a sample app to become Ready, scales it, deletes it, and waits for garbage collection.
