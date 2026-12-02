// @ts-check
import type * as Preset from "@docusaurus/preset-classic";
import type { Config } from "@docusaurus/types";
import type * as Plugin from "@docusaurus/types/src/plugin";
import type * as OpenApiPlugin from "docusaurus-plugin-openapi-docs";

const config: Config = {
  future: {
    experimental_faster: (process.env.DOCUSAURUS_FASTER ?? "true") === "true",
    v4: true,
  },
  title: "Jatrix Docs",
  tagline: "SaaS Governance Engine — Identity, Multi-tenancy, Authorization",
  url: "https://jatrix.cloud",
  baseUrl: "/",
  onBrokenLinks: "throw",
  favicon: "img/logo.png",

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
  },

  organizationName: "jatrix",
  projectName: "jatrix-docs",
  trailingSlash: false,

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          docItemComponent: "@theme/ApiItem",
          routeBasePath: "docs",
          exclude: ["superpowers/**"],
        },
        blog: false,
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: "dark",
      respectPrefersColorScheme: true,
    },
    docs: {
      sidebar: {
        hideable: true,
      },
    },
    navbar: {
      title: "Jatrix",
      logo: {
        alt: "JATRIX",
        src: "img/owl.svg",
        srcDark: "img/owl-dark.svg",
      },
      items: [
        {
          type: "doc",
          docId: "intro",
          position: "left",
          label: "Docs",
        },
        {
          label: "API Reference",
          position: "left",
          to: "/docs/api",
        },
        {
          label: "Community",
          position: "left",
          to: "/#community",
        },
        {
          label: "Spec",
          position: "left",
          href: "https://github.com/jatrix-io/jatrix-spec",
        },
        {
          href: "https://github.com/jatrix-io",
          position: "right",
          className: "header-github-link",
          "aria-label": "GitHub",
        },
        {
          label: "Get started",
          position: "right",
          to: "/docs/intro",
          className: "navbar-cta-btn",
        },
      ],
    },
    footer: {
      style: "light",
      links: [
        {
          title: "~/docs",
          items: [
            { label: "Getting started", to: "/docs/intro" },
            { label: "API reference", to: "/docs/api" },
          ],
        },
        {
          title: "~/open",
          items: [
            { label: "Specification", href: "https://github.com/jatrix-io/jatrix-spec" },
            { label: "Decisions (ADRs)", href: "https://github.com/jatrix-io/jatrix-spec/tree/main/decisions" },
            { label: "GitHub", href: "https://github.com/jatrix-io" },
          ],
        },
        {
          title: "~/procodeind",
          items: [
            { label: "procodeind.com", href: "https://procodeind.com" },
            { label: "Sponsor", href: "https://github.com/sponsors/procode-ind" },
            { label: "CondorPay", href: "https://www.npmjs.com/package/@condorpay/sdk" },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} ProCode Ind LLC · Cartagena, Colombia`,
    },
    prism: {
      additionalLanguages: ["json", "bash", "go", "javascript"],
    },
    languageTabs: [
      { highlight: "bash", language: "curl", logoClass: "curl" },
      { highlight: "go", language: "go", logoClass: "go" },
      { highlight: "javascript", language: "javascript", logoClass: "nodejs" },
    ],
  } satisfies Preset.ThemeConfig,

  plugins: [
    [
      "docusaurus-plugin-openapi-docs",
      {
        id: "openapi",
        docsPluginId: "classic",
        config: {
          jatrix: {
            specPath: "openapi/jatrix-v1.yaml",
            outputDir: "docs/api",
            sidebarOptions: {
              groupPathsBy: "tag",
              categoryLinkSource: "tag",
            },
          } satisfies OpenApiPlugin.Options,
        } satisfies Plugin.PluginOptions,
      },
    ],
    function nodeBuiltinsFallback() {
      return {
        name: "node-builtins-fallback",
        // postman-code-generators uses Node built-ins (path, fs, os) that don't
        // exist in browser bundles. Tell rspack/webpack to return empty stubs.
        configureWebpack() {
          return {
            resolve: {
              fallback: {
                path: false,
                fs: false,
                os: false,
              },
            },
          };
        },
      };
    },
  ],

  themes: ["docusaurus-theme-openapi-docs"],
};

export default config;
