import styled, { css, CSSProp } from "styled-components";
import { ChangeEvent, InputHTMLAttributes } from "react";
import { StatefulForm } from "./stateful-form";
import { Figure, FigureProps } from "./figure";
import { FieldLane, FieldLaneProps, FieldLaneStyles } from "./field-lane";
import { useTheme } from "./../theme/provider";
import { RadioThemeConfig } from "theme";
import { applyClassName } from "./../constants/classname";

export const RadioMode = {
  Radio: "radio",
  Button: "button",
} as const;

export type RadioMode = (typeof RadioMode)[keyof typeof RadioMode];

interface BaseRadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "style"> {
  value?: string;
  label?: string;
  description?: string;
  checked?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  name?: string;
  highlightOnChecked?: boolean;
  styles?: BaseRadioStyles;
  showError?: boolean;
  errorMessage?: string;
  mode?: RadioMode;
  icon?: FigureProps;
}

interface BaseRadioStyles {
  descriptionStyle?: CSSProp;
  self?: CSSProp;
  titleStyle?: CSSProp;
  inputWrapperStyle?: CSSProp;
  labelStyle?: CSSProp;
  textWrapperStyle?: CSSProp;
}

export interface RadioOption {
  value?: string;
  label?: string;
  description?: string;
  icon?: FigureProps;
}

function BaseRadio({
  value,
  label,
  description,
  checked,
  onChange,
  name,
  highlightOnChecked,
  showError,
  styles,
  mode = "radio",
  icon,
  id,
  ...props
}: BaseRadioProps) {
  const { currentTheme } = useTheme();
  const radioTheme = currentTheme.radio;

  const resolvediconSize = icon?.size ?? (mode === "button" ? 25 : 16);

  return (
    <Label
      aria-label="radio-label"
      $isRadio={mode === "radio"}
      htmlFor={props.disabled ? null : id}
      $highlight={highlightOnChecked}
      $checked={checked}
      $style={styles?.textWrapperStyle}
      $hasDescription={!!description}
      $disabled={props.disabled}
      $theme={radioTheme}
    >
      <InputWrapper
        $style={styles?.inputWrapperStyle}
        aria-label="radio-input-container"
        $isRadio={mode === "radio"}
      >
        <HiddenRadio
          type="radio"
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          checked={checked}
          $disabled={props.disabled}
          readOnly
          {...props}
          $style={styles?.self}
          disabled={props.disabled}
        />
        <Circle
          aria-label="radio-circle"
          $isRadio={mode === "radio"}
          $error={showError}
          $style={styles?.self}
          $theme={radioTheme}
        />
        <Figure
          {...icon}
          aria-label={
            typeof icon?.image === "string" ? "radio-image" : "radio-icon"
          }
          size={resolvediconSize}
        />
        {label && (
          <LabelText
            aria-label="radio-label-wrapper"
            $style={styles?.labelStyle}
            $theme={radioTheme}
          >
            {label}
          </LabelText>
        )}
      </InputWrapper>
      {description && (
        <DescriptionText
          $isRadio={mode === "radio"}
          $highlight={highlightOnChecked}
          $style={styles?.descriptionStyle}
          $descriptionColor={radioTheme.descriptionColor}
        >
          {description}
        </DescriptionText>
      )}
    </Label>
  );
}

export type RadioStyles = BaseRadioStyles & FieldLaneStyles;

export interface RadioProps
  extends Omit<BaseRadioProps, "styles">,
    Omit<FieldLaneProps, "styles" | "type" | "dropdowns" | "actions"> {
  styles?: RadioStyles;
}

function Radio({
  label,
  showError,
  styles,
  errorMessage,
  helper,
  disabled,
  name,
  id,
  title,
  description,
  labelGap,
  labelWidth,
  labelPosition,
  className,
  labelIcon,
  mobile,
  ...rest
}: RadioProps) {
  const inputId = StatefulForm.sanitizeId({
    id: id ? `${id}-${rest.value ?? "value"}` : null,
    prefix: `radio-${rest.value ?? "value"}`,
    name,
  });

  const {
    bodyStyle,
    controlStyle,
    containerStyle,
    titleStyle,
    helperArrowStyle,
    helperDrawerStyle,
    helperIconStyle,
    ...baseRadiotyles
  } = styles ?? {};

  return (
    <FieldLane
      id={inputId}
      labelIcon={labelIcon}
      mobile={mobile}
      labelGap={labelGap}
      labelWidth={labelWidth}
      labelPosition={labelPosition}
      showError={showError}
      errorMessage={errorMessage}
      label={title}
      helper={helper}
      disabled={disabled}
      className={applyClassName("radio", className)}
      required={rest.required}
      styles={{
        bodyStyle: css`
          align-items: center;
          ${bodyStyle}
        `,
        controlStyle: css`
          ${rest.mode === "button" &&
          css`
            flex-grow: 1;
          `}
          ${controlStyle}
        `,
        containerStyle,
        labelStyle: titleStyle,
        helperArrowStyle,
        helperDrawerStyle,
        helperIconStyle,
      }}
    >
      <BaseRadio
        {...rest}
        disabled={disabled}
        showError={showError}
        name={name}
        label={label}
        description={description}
        id={inputId}
        styles={baseRadiotyles}
      />
    </FieldLane>
  );
}

const Label = styled.label<{
  $highlight?: boolean;
  $checked?: boolean;
  $style?: CSSProp;
  $hasDescription?: boolean;
  $disabled?: boolean;
  $isRadio?: boolean;
  $theme: RadioThemeConfig;
}>`
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 2px;
  cursor: pointer;
  font-size: 12px;
  border: 0.5px solid transparent;

  background-color: ${({ $highlight, $checked, $theme }) => {
    if ($highlight && $checked)
      return (
        $theme?.highlightCheckedBackgroundColor ||
        $theme?.checkedBackgroundColor ||
        "transparent"
      );

    return "transparent";
  }};

  ${({ $highlight, $checked, $isRadio, $theme }) =>
    $highlight && $checked && !$isRadio
      ? css`
          border-radius: 4px;
          border: 0.5px solid ${$theme?.highlightCheckedBorderColor};
          background-color: ${$theme?.highlightCheckedBackgroundColor};
        `
      : $highlight &&
        !$checked &&
        !$isRadio &&
        css`
          border-radius: 4px;
          border: 0.5px solid ${$theme?.highlightBorderColor};
        `}

  padding: ${({ $highlight }) => ($highlight ? "0.75rem" : "0")};
  width: 100%;
  transition: background-color 0.2s;

  ${({ $disabled, $highlight, $checked, $isRadio, $theme }) =>
    !$disabled &&
    css`
      &:hover {
        border: 0.5px solid
          ${$highlight && $checked && !$isRadio
            ? $theme?.highlightCheckedBorderColor
            : $highlight && !$isRadio
              ? $theme?.highlightCheckedBorderColor
              : "transparent"};

        background-color: ${(() => {
          if ($highlight && $checked) {
            return $theme?.highlightCheckedBackgroundColor;
          } else if ($highlight) {
            return $theme?.highlightBackgroundColor;
          }
          return "transparent";
        })()};
      }
    `};

  ${({ $disabled }) =>
    $disabled &&
    css`
      cursor: not-allowed;
      opacity: 0.6;
      user-select: none;
    `}

  ${({ $isRadio }) =>
    !$isRadio &&
    css`
      justify-content: center;
      align-items: center;
      align-self: stretch;
    `}

  ${({ $style }) => $style}
`;

const HiddenRadio = styled.input<{ $disabled?: boolean; $style?: CSSProp }>`
  position: absolute;
  opacity: 0;
  pointer-events: none;
  background: none;
  appearance: none;
  -webkit-appearance: none;

  ${({ $disabled }) =>
    $disabled &&
    css`
      cursor: not-allowed;
      opacity: 0.6;
      user-select: none;
    `}

  ${({ $style }) => $style}
`;

const Circle = styled.div<{
  $style?: CSSProp;
  $error?: boolean;
  $isRadio?: boolean;
  $theme: RadioThemeConfig;
}>`
  width: 16px;
  height: 16px;
  border-radius: 9999px;
  border: 1px solid ${({ $theme }) => $theme?.borderColor || "#4b5563"};
  background-color: ${({ $theme }) => $theme?.backgroundColor};
  overflow: hidden;

  ${({ $error }) =>
    $error &&
    css`
      border-color: #dc2626;
    `}

  input:checked + & {
    border-width: 5px;
    border-color: ${({ $theme }) => $theme?.checkedBorderColor || "#61a9f9"};
    background-color: ${({ $theme }) =>
      $theme?.checkedBackgroundColor || "transparent"};
    box-shadow: 0 0 0 1px
      ${({ $theme }) => $theme?.checkedOutsideBorderColor || "#61a9f9"};
  }

  ${({ $isRadio }) =>
    !$isRadio &&
    css`
      display: none;
    `}

  ${({ $style }) => $style}
`;

const InputWrapper = styled.div<{ $style?: CSSProp; $isRadio?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;

  ${({ $isRadio }) =>
    $isRadio
      ? css`
          flex-direction: row;
        `
      : css`
          flex-direction: column;
        `}

  ${({ $style }) => $style}
`;

const LabelText = styled.div<{ $style?: CSSProp; $theme: RadioThemeConfig }>`
  font-size: 14px;
  color: ${({ $theme }) => $theme.textColor || "#000"};
  ${({ $style }) => $style}
`;

const DescriptionText = styled.span<{
  $highlight?: boolean;
  $style?: CSSProp;
  $isRadio?: boolean;
  $descriptionColor?: string;
}>`
  ${({ $highlight, $isRadio }) =>
    $highlight &&
    $isRadio &&
    css`
      font-size: 14px;
    `}
  color: ${({ $descriptionColor }) => $descriptionColor || "#4b5563"};

  ${({ $isRadio }) =>
    $isRadio
      ? css`
          margin-left: 24px;
        `
      : css`
          font-size: 12px;
          text-align: center;
        `}
  ${({ $style }) => $style};
`;

export { Radio };
