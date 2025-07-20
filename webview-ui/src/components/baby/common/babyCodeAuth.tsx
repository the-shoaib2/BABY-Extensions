import React from "react"
import { ButtonLink } from "./ButtonLink"
import { ButtonSecondary } from "./ButtonSecondary"
import Logo from "./Logo"
import { useAppTranslation } from "@/i18n/TranslationContext"
import { getbabyCodeBackendSignInUrl, getbabyCodeBackendSignUpUrl } from "../helpers"
import { useExtensionState } from "@/context/ExtensionStateContext"

interface babyCodeAuthProps {
	onManualConfigClick?: () => void
	className?: string
}

const BabyCodeAuth: React.FC<babyCodeAuthProps> = ({ onManualConfigClick, className = "" }) => {
	const { uriScheme, uiKind } = useExtensionState()

	const { t } = useAppTranslation()

	return (
		<div className={`flex flex-col items-center ${className}`}>
			<Logo />

			<h2 className="m-0 p-0 mb-4">{t("baby:welcome.greeting")}</h2>
			<p className="text-center mb-2">{t("baby:welcome.introText1")}</p>
			<p className="text-center mb-2">{t("baby:welcome.introText2")}</p>
			{/* <p className="text-center mb-5">{t("baby:welcome.introText3")}</p> */}

			<div className="w-full flex flex-col gap-5">
				<ButtonLink
					href={getbabyCodeBackendSignUpUrl(uriScheme, uiKind)}
					onClick={() => {
						if (uiKind === "Web" && onManualConfigClick) {
							onManualConfigClick()
						}
					}}>
					{t("baby:welcome.ctaButton")}
				</ButtonLink>

				{!!onManualConfigClick && (
					<ButtonSecondary onClick={() => onManualConfigClick && onManualConfigClick()}>
						{t("baby:welcome.manualModeButton")}
					</ButtonSecondary>
				)}

				<div className="text-center text-vscode-descriptionForeground">
					{t("baby:welcome.alreadySignedUp")}{" "}
					<a
						href={getbabyCodeBackendSignInUrl(uriScheme, uiKind)}
						className="underline"
						style={{ color: "inherit" }}>
						{t("baby:welcome.loginText")}
					</a>
				</div>
			</div>
		</div>
	)
}

export default BabyCodeAuth
