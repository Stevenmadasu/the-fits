import React from 'react';
import { LucideIcon, LucideProps } from 'lucide-react-native';
import { colors } from '../../theme';

interface IconProps extends Omit<LucideProps, 'color'> {
    icon: LucideIcon;
    color?: string;
    size?: number;
    strokeWidth?: number;
}

/**
 * Validated Icon Component
 * Enforces design system rules:
 * - Default stroke width: 1.5px (Fine/Architectural)
 * - Default color: Primary Text
 * - No decorative icons allowed (enforced by usage policy)
 */
export const Icon: React.FC<IconProps> = ({
    icon: IconComponent,
    color = colors.primary[500], // Default: Forest Green
    size = 24,
    strokeWidth = 1.5, // Default: Fine/Architectural
    ...props
}) => {
    return (
        <IconComponent
            color={color}
            size={size}
            strokeWidth={strokeWidth}
            {...props}
        />
    );
};
