

const validationPage = "/pages/patron-validation";
const stringHelpers = window.CgxShopifyCompatibility.StringHelpers;
if (!stringHelpers.endsWith(window.location.href, validationPage)) {
    window.location.replace(validationPage);
}