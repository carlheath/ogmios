#!/bin/bash
# MCP Activation Script for PAI
# Usage: mcp-activate.sh <server-name> [server-name...]
# Example: mcp-activate.sh bluesky github-official

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PAI_DIR="${PAI_DIR:-$HOME/.claude}"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

show_help() {
    echo "MCP Activation Script"
    echo ""
    echo "Usage: mcp-activate.sh <command> [args]"
    echo ""
    echo "Commands:"
    echo "  list              List available MCP servers"
    echo "  status            Show currently active servers"
    echo "  activate <name>   Activate a server (reconnect to Claude Code)"
    echo "  deactivate        Deactivate all Docker MCP servers"
    echo "  help              Show this help"
    echo ""
    echo "Examples:"
    echo "  mcp-activate.sh list"
    echo "  mcp-activate.sh activate bluesky"
    echo "  mcp-activate.sh status"
}

list_servers() {
    echo -e "${GREEN}Available MCP Servers (Docker MCP Gateway):${NC}"
    echo ""
    docker mcp server list 2>/dev/null | tail -n +3 || echo "Could not list servers"
}

show_status() {
    echo -e "${GREEN}Claude Code MCP Status:${NC}"
    echo ""
    claude mcp list 2>/dev/null || echo "Could not get status"
}

activate_server() {
    local server="$1"

    if [ -z "$server" ]; then
        echo -e "${RED}Error: No server specified${NC}"
        echo "Usage: mcp-activate.sh activate <server-name>"
        exit 1
    fi

    # Note: Docker MCP Gateway activates the entire gateway, not individual servers.
    # The server parameter is logged for clarity but the gateway is all-or-nothing.
    echo -e "${YELLOW}Activating Docker MCP Gateway for Claude Code (requested: ${server})...${NC}"
    echo -e "${YELLOW}Note: Gateway activates all Docker MCP servers, not just '${server}'.${NC}"
    docker mcp client connect claude-code --global 2>&1

    echo ""
    echo -e "${GREEN}Done! Restart Claude Code session to use MCP tools.${NC}"
    echo "Run: /compact or start a new session"
}

deactivate_all() {
    echo -e "${YELLOW}Deactivating Docker MCP Gateway from Claude Code...${NC}"
    docker mcp client disconnect claude-code --global 2>&1

    echo ""
    echo -e "${GREEN}Done! Docker MCP disconnected.${NC}"
    echo "Restart Claude Code session to apply changes."
}

# Main
case "${1:-help}" in
    list)
        list_servers
        ;;
    status)
        show_status
        ;;
    activate)
        activate_server "$2"
        ;;
    deactivate)
        deactivate_all
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        echo -e "${RED}Unknown command: $1${NC}"
        show_help
        exit 1
        ;;
esac
