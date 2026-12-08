{
  description = "Nix flake for HHH - heart os";

  # Dependencies of this flake
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs";
    flake-utils.url = "github:numtide/flake-utils";
  };

  # Outputs this flake produces
  outputs = {
    self,
    nixpkgs,
    flake-utils,
    ...
  } @ inputs:
    flake-utils.lib.eachDefaultSystem (
      localSystem: let
        pkgs = import nixpkgs {
          inherit localSystem;
        };
      in {
        packages.default = pkgs.buildNpmPackage {
          pname = "heart-os";
          version = "0.1.0";
          src = ./.;
          VITE_SERVER_URL = "http://100.70.240.94:8000";

          preBuild = ''
            echo "VITE_SERVER_URL=$VITE_SERVER_URL" > .env
          '';
          # Generate this hash with: nix run nixpkgs#prefetch-npm-deps -- package-lock.json
          npmDepsHash = "sha256-+nFwhqYfIrWvv69SpDanCqWSbAPLnU3zi61o1vXetFA=";
          # Vite outputs to dist/ by default
          installPhase = ''
            cp -r dist $out
          '';
        };

        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            just
            alejandra
            nodejs_24 # Provides node and npm
            typescript
          ];

          shellHook = ''
            echo "heart-os dev shell"
            echo "Node.js $(node --version)"
            echo "Run 'npm install' to populate node_modules if you haven't already."
            echo "Then use 'just dev' or 'just build'."
          '';
        };
      }
    );
}
