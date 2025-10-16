// tools/state_manager.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};

    class RadiusStateManager {
        constructor() {
            this.state = {
                mode: 'advanced', 
                radii: {
                    // Valores iniciales actualizados para coincidir con a7.html (30/70)
                    tlh: 30, tlv: 30, trh: 70, trv: 30,
                    brh: 70, brv: 70, blh: 30, blv: 70,
                },
                simpleRadii: { top: 50, bottom: 50, left: 50, right: 50 },
                backgroundColor: { r: 131, g: 58, b: 180, a: 1 }, // <--- AÑADIDO
            };
            this._runMappingLogic();
        }

        getState() {
            return this.state;
        }
        
        updateState(newStatePart) {
            this.state = { ...this.state, ...newStatePart };
            
            // CORRECCIÓN: Solo ejecutar mapeo si se actualizó un valor de radio, no solo el modo.
            const radiiUpdated = newStatePart.radii || newStatePart.simpleRadii;
            
            if (radiiUpdated) {
                this._runMappingLogic();
            }
            
            this._dispatchEvent('stateChange', { state: this.state });
        }
        
        mapAdvancedToSimple() {
            const { radii } = this.state;
            this.state.simpleRadii.top = Math.round((radii.tlh + (100 - radii.trh)) / 2);
            this.state.simpleRadii.bottom = Math.round((radii.blh + (100 - radii.brh)) / 2);
            this.state.simpleRadii.left = Math.round((radii.tlv + (100 - radii.blv)) / 2);
            this.state.simpleRadii.right = Math.round((radii.trv + (100 - radii.brv)) / 2);
        }

        mapSimpleToAdvanced() {
            const { simpleRadii } = this.state;
            
            const offset = 2;
            const clamp = (value) => Math.max(0, Math.min(100, value));
            
            this.state.radii.tlh = clamp(simpleRadii.top - offset);
            this.state.radii.tlv = clamp(simpleRadii.left - offset);
            this.state.radii.trv = clamp(simpleRadii.right - offset);
            this.state.radii.blh = clamp(simpleRadii.bottom - offset);
            
            this.state.radii.trh = clamp((100 - simpleRadii.top) - offset);
            this.state.radii.brh = clamp((100 - simpleRadii.bottom) - offset);
            this.state.radii.blv = clamp((100 - simpleRadii.left) - offset);
            this.state.radii.brv = clamp((100 - simpleRadii.right) - offset);
        }

        _runMappingLogic() {
            if (this.state.mode === 'simple') {
                 this.mapSimpleToAdvanced();
            } else {
                 this.mapAdvancedToSimple();
            }
        }
        
        generateCss() {
             const { radii } = this.state;
             return `border-radius: ${radii.tlh}% ${radii.trh}% ${radii.brh}% ${radii.blh}% / ${radii.tlv}% ${radii.trv}% ${radii.brv}% ${radii.blv}%;`;
        }

        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true });
            document.dispatchEvent(event);
        }
    }

    window.FancyBorderTools.RadiusStateManager = RadiusStateManager;
})();
