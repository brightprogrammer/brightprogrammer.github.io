{
  description = "Dev shell for brightprogrammer.github.io (Hugo site)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11";
    # Pinned to the nixpkgs commit that packages Hugo 0.168.0, the version
    # .github/workflows/hugo.yml (HUGO_VERSION) deploys with. Keep the two in sync.
    nixpkgs-hugo.url = "github:NixOS/nixpkgs/f95d9da0e8c49f430832000ca0f2ac7beb2c3237";
  };

  outputs =
    {
      self,
      nixpkgs,
      nixpkgs-hugo,
    }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "x86_64-darwin"
        "aarch64-darwin"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f system);
    in
    {
      devShells = forAllSystems (
        system:
        let
          pkgs = import nixpkgs { inherit system; };
          hugoPkg = (import nixpkgs-hugo { inherit system; }).hugo;
        in
        {
          default = pkgs.mkShell {
            packages = [
              hugoPkg
              # pkgs.nodejs
              pkgs.git
            ];
            shellHook = ''
              # if [ ! -d "node_modules" ]; then
              #   echo "Installing npm dependencies..."
              #   if [ -f "package-lock.json" ]; then
              #     npm ci
              #   else
              #     npm install
              #   fi
              # fi
              # echo "brightprogrammer.github.io dev shell ready (hugo + nodejs/npm)"
            '';
          };
        }
      );
    };
}
