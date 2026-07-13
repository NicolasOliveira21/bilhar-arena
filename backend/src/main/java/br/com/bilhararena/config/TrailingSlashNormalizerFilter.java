package br.com.bilhararena.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Spring Boot 3.2 / Spring Framework 6 removed
 * {@code PathMatchConfigurer.setUseTrailingSlashMatch()}.
 * <p>
 * This filter normalizes URIs by stripping a single trailing slash
 * (e.g. {@code /api/design-tokens/} → {@code /api/design-tokens})
 * so that handler mappings match consistently.
 * <p>
 * Uses a request wrapper — no HTTP redirect, no method change,
 * no extra round-trip. Fully transparent to the client.
 */
@Component
public class TrailingSlashNormalizerFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        String uri = request.getRequestURI();
        if (uri.length() > 1 && uri.endsWith("/")) {
            String normalized = uri.substring(0, uri.length() - 1);
            filterChain.doFilter(new NormalizedUriRequestWrapper(request, normalized), response);
        } else {
            filterChain.doFilter(request, response);
        }
    }

    private static class NormalizedUriRequestWrapper extends HttpServletRequestWrapper {

        private final String normalizedUri;

        NormalizedUriRequestWrapper(HttpServletRequest request, String normalizedUri) {
            super(request);
            this.normalizedUri = normalizedUri;
        }

        @Override
        public String getRequestURI() {
            return normalizedUri;
        }

        @Override
        public StringBuffer getRequestURL() {
            String original = super.getRequestURL().toString();
            return new StringBuffer(original.replaceFirst("/$", ""));
        }

        @Override
        public String getServletPath() {
            String path = super.getServletPath();
            return path.length() > 1 && path.endsWith("/")
                    ? path.substring(0, path.length() - 1)
                    : path;
        }
    }
}
