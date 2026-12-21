import io.github.treesitter.jtreesitter.Language;
import io.github.treesitter.jtreesitter.elzmessages.TreeSitterElzmessages;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

public class TreeSitterElzmessagesTest {
    @Test
    public void testCanLoadLanguage() {
        assertDoesNotThrow(() -> new Language(TreeSitterElzmessages.language()));
    }
}
