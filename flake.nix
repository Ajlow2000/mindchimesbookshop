{
  description = "Mind Chimes Bookshop static website (Astro)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { self, nixpkgs }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "x86_64-darwin"
        "aarch64-darwin"
      ];
      forAllSystems = f:
        nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});

      mkSite = pkgs: { astroSite ? "https://www.mindchimesbookshop.com", astroBase ? "/" }:
        pkgs.buildNpmPackage {
          pname = "mindchimesbookshop-site";
          version = "1.0.0";

          src = pkgs.lib.fileset.toSource {
            root = ./.;
            fileset = pkgs.lib.fileset.unions [
              ./package.json
              ./package-lock.json
              ./astro.config.mjs
              ./tsconfig.json
              ./public
              ./src
            ];
          };

          nodejs = pkgs.nodejs_22;
          npmDepsHash = "sha256-GdQMgeKkkSUyblKnC236spyWMyGH5gqyqnswGdMwxAk=";
          npmFlags = [ "--ignore-scripts" ];

          env = {
            ASTRO_TELEMETRY_DISABLED = "1";
            ASTRO_SITE = astroSite;
            ASTRO_BASE = astroBase;
          };

          doCheck = true;
          checkPhase = ''
            runHook preCheck
            npm test
            runHook postCheck
          '';

          installPhase = ''
            runHook preInstall
            cp -r dist $out
            runHook postInstall
          '';
        };
    in
    {
      packages = forAllSystems (pkgs: {
        # Root-path build (for custom domain www.mindchimesbookshop.com or any root static host)
        default = mkSite pkgs { };

        # Project subpath build (for https://ajlow2000.github.io/mindchimesbookshop/)
        github-pages = mkSite pkgs {
          astroSite = "https://ajlow2000.github.io";
          astroBase = "/mindchimesbookshop";
        };
      });

      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          packages = [
            pkgs.nodejs_22
          ];

          env = {
            ASTRO_TELEMETRY_DISABLED = "1";
          };

          shellHook = ''
            echo "Mind Chimes Bookshop dev shell (Node $(node --version))"
            echo "Commands: npm run dev | npm test | npm run check | npm run build | nix build"
          '';
        };
      });

      checks = forAllSystems (pkgs: {
        site = self.packages.${pkgs.stdenv.hostPlatform.system}.default;
      });
    };
}
