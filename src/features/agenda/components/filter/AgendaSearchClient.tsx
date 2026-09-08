"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { SearchIcon } from "lucide-react";
import { useState } from "react";

export default function AgendaSearchClient() {
  const [search, setSearch] = useState<string>("");

  return (
    <InputGroup className="h-10 max-w-full sm:max-w-1/2">
      <InputGroupInput placeholder="Search..." />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
    </InputGroup>
  );
}
