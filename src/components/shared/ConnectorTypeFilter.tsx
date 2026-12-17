import { useState } from "react";
import { Plug, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

const connectorTypeOptions = [
  "Type2",
  "CCS2",
  "CHAdeMO",
  "GB/T",
  "Domestic",
  "Industrial",
  "DOMESTIC_D",
  "SMARTPLUG",
  "IEC_62196_T2",
] as const;

type ConnectorTypeFilterProps = {
  open: boolean;
  appliedConnectorTypes: string[];
  onApply: (connectorTypes: string[]) => void;
  onClose: () => void;
};

export default function ConnectorTypeFilter({
  open,
  appliedConnectorTypes,
  onApply,
  onClose,
}: ConnectorTypeFilterProps) {
  const [draftConnectorTypes, setDraftConnectorTypes] = useState<string[]>(
    appliedConnectorTypes,
  );

  const toggleConnectorType = (connectorType: string) => {
    setDraftConnectorTypes((current) =>
      current.includes(connectorType)
        ? current.filter((value) => value !== connectorType)
        : [...current, connectorType],
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent
        className="ecoplug-connector-filter__dialog"
        overlayClassName="ecoplug-connector-filter__overlay"
        showCloseButton={false}
      >
        <header className="ecoplug-connector-filter__header">
          <DialogTitle className="ecoplug-connector-filter__title">
            Select connector types
          </DialogTitle>
          <button
            type="button"
            className="ecoplug-connector-filter__close"
            aria-label="Close connector type filter"
            onClick={onClose}
          >
            <X aria-hidden="true" size={20} strokeWidth={1.8} />
          </button>
        </header>

        <div
          className="ecoplug-connector-filter__list"
          role="group"
          aria-label="Connector types"
        >
          {connectorTypeOptions.map((connectorType) => {
            const checked = draftConnectorTypes.includes(connectorType);

            return (
              <div
                className="ecoplug-connector-filter__row"
                key={connectorType}
                onClick={() => toggleConnectorType(connectorType)}
              >
                <span className="ecoplug-connector-filter__icon-tile">
                  <Plug
                    aria-hidden="true"
                    className="ecoplug-connector-filter__icon"
                    size={20}
                    strokeWidth={1.5}
                  />
                </span>
                <span className="ecoplug-connector-filter__name">
                  {connectorType}
                </span>
                <Checkbox
                  aria-label={connectorType}
                  checked={checked}
                  onCheckedChange={(value) =>
                    setDraftConnectorTypes((current) =>
                      value
                        ? current.includes(connectorType)
                          ? current
                          : [...current, connectorType]
                        : current.filter((item) => item !== connectorType),
                    )
                  }
                  onClick={(event) => event.stopPropagation()}
                  className="ecoplug-connector-filter__checkbox"
                />
              </div>
            );
          })}
        </div>

        <footer className="ecoplug-connector-filter__footer">
          <Button
            type="button"
            variant="ghost"
            className="ecoplug-connector-filter__clear"
            onClick={() => setDraftConnectorTypes([])}
          >
            Clear all
          </Button>
          <Button
            type="button"
            className={`ecoplug-connector-filter__apply${draftConnectorTypes.length > 0 ? " is-active" : ""}`}
            onClick={() => {
              onApply(draftConnectorTypes);
              onClose();
            }}
          >
            Apply
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
