
document.addEventListener('DOMContentLoaded', function () {
  const variantData = window.productVariants || [];
  const wrapper = document.querySelector('#CustomVariantSelectors');
  const selectors = wrapper.querySelectorAll('.CustomSelector__Dropdown');

  selectors.forEach(dropdown => {
    const selected = dropdown.querySelector('.CustomSelector__Selected');
    const options = dropdown.querySelector('.CustomSelector__Options');

    dropdown.addEventListener('click', () => {
      options.style.display = options.style.display === 'block' ? 'none' : 'block';
    });

    options.querySelectorAll('.CustomSelector__Option').forEach(option => {
      option.addEventListener('click', e => {
        e.stopPropagation();
        selected.textContent = option.textContent;

        options.querySelectorAll('.CustomSelector__Option').forEach(opt => opt.classList.remove('is-selected'));
        option.classList.add('is-selected');

        updateVariantId(); // 🔁 Update hidden input after change
        options.style.display = 'none';
      });
    });
  });

  function updateVariantId() {
    const selectedOptions = [];
    wrapper.querySelectorAll('.CustomSelector__Wrapper').forEach(group => {
      const selected = group.querySelector('.CustomSelector__Selected').textContent.trim();
      selectedOptions.push(selected);
    });

    const matched = variantData.find(variant =>
      selectedOptions.every((value, index) => variant.options[index] === value)
    );

    if (matched) {
      const hiddenInput = document.querySelector('input[name="id"]');
      if (hiddenInput) {
        hiddenInput.value = matched.id;
      }
    }
  }

  // Close dropdowns when clicking outside
  document.addEventListener('click', e => {
    selectors.forEach(dropdown => {
      if (!dropdown.contains(e.target)) {
        dropdown.querySelector('.CustomSelector__Options').style.display = 'none';
      }
    });
  });
});
